#!/usr/bin/env python3
"""RailwayPrep Sheet register nightly refresh (backup ke sath 2:30 AM IST).
Sirf sync-owned columns likhta hai:
  Leads_Users A:R        (S:U user ke My Tag/My Note/Status — kabhi nahi chhuta)
  Payments_Revenue A:N   (O user ka My Note — kabhi nahi chhuta)
  Followups A:H          (I:J user ke — kabhi nahi chhuta)
  Summary_Daily_Monthly, Chart_Data, Dashboard KPI (A1:E6)
  My_Notes / README — kabhi nahi chhuta.
Secrets env se: SUPABASE_DB_URL, DRIVE_SA_JSON. Personal data print nahi hota."""
import json, os
from collections import Counter, defaultdict
from datetime import datetime, timedelta, timezone

import psycopg2
import psycopg2.extras
from google.oauth2 import service_account
from google.oauth2.credentials import Credentials as UserCredentials
from googleapiclient.discovery import build

SID = "1SAyzSNeCjleGYaijUl2lOvf8pSaSJ3GclUFQevPVPf0"  # RailwayPrep_Income_and_Users_Ledger
IST = timezone(timedelta(hours=5, minutes=30))
now = datetime.now(IST)
today = now.date()

conn = psycopg2.connect(os.environ["SUPABASE_DB_URL"])
cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

cur.execute("""
select p.id, p.full_name, p.email,
       right(regexp_replace(coalesce(p.phone,''),'[^0-9]','','g'),4) phone_last4,
       coalesce(nullif(p.target_exam,''),'Not set') exam,
       coalesce(p.rrb_zone,'') zone,
       to_char(p.created_at at time zone 'Asia/Kolkata','YYYY-MM-DD HH24:MI') signup_ist,
       coalesce((select e.meta->>'source' from user_activity_events e
                 where e.user_id=p.id and e.meta ? 'source'
                 order by e.created_at limit 1),'Unknown') source,
       (select count(*) from test_attempts t where t.user_id=p.id) tests,
       coalesce(to_char((select max(e.created_at) from user_activity_events e
                 where e.user_id=p.id) at time zone 'Asia/Kolkata','YYYY-MM-DD HH24:MI'),'') last_active,
       case when p.is_pass_pro and (p.pass_pro_expires_at is null or p.pass_pro_expires_at>now())
            then 'PRO' else 'Free' end pass_status,
       coalesce(to_char(p.pass_pro_expires_at at time zone 'Asia/Kolkata','YYYY-MM-DD'),'') pass_expiry,
       coalesce((select sum(amount) from pass_pro_payments pp
                 where pp.user_id=p.id and pp.status='approved'),0) total_paid,
       coalesce((select array_to_string(tags,', ') from admin_user_notes n
                 where n.user_id=p.id),'') tags,
       coalesce((select to_char(follow_up_date,'YYYY-MM-DD') from admin_user_notes n
                 where n.user_id=p.id and n.follow_up_date is not null),'') follow_up,
       coalesce(to_char((select max(pp.created_at) from pass_pro_payments pp
                 where pp.user_id=p.id and pp.status<>'approved')
                 at time zone 'Asia/Kolkata','YYYY-MM-DD HH24:MI'),'') last_abandoned
from profiles p order by p.created_at""")
leads = cur.fetchall()

cur.execute("""
select to_char(coalesce(pp.paid_at,pp.verified_at,pp.created_at)
               at time zone 'Asia/Kolkata','YYYY-MM-DD HH24:MI') date_ist,
       coalesce(p.full_name,'') student, coalesce(pp.user_email,'') email,
       coalesce(pp.plan_key,'') plan, pp.list_price_inr, pp.wallet_used_inr,
       pp.coupon_discount_inr, pp.amount paid,
       coalesce(pp.razorpay_fee_inr,0)+coalesce(pp.razorpay_tax_inr,0) fee_gst,
       pp.refund_amount_inr,
       case when pp.status='approved'
            then pp.amount-coalesce(pp.razorpay_fee_inr,0)-coalesce(pp.razorpay_tax_inr,0)
                 -coalesce(pp.refund_amount_inr,0) end net,
       coalesce(to_char(pp.settled_at at time zone 'Asia/Kolkata','YYYY-MM-DD'),'') settlement_date,
       coalesce(pp.utr_or_payment_id,'') payment_id, pp.status
from pass_pro_payments pp left join profiles p on p.id=pp.user_id
order by pp.created_at""")
pays = cur.fetchall()

cur.execute("""
select coalesce(p.full_name,'') student, coalesce(nullif(p.target_exam,''),'Not set') exam,
       'Abandoned checkout' segment,
       coalesce(to_char(greatest(l.first_sent_at,l.second_sent_at)
               at time zone 'Asia/Kolkata','YYYY-MM-DD HH24:MI'),'') last_contact,
       (case when l.first_sent_at is not null then 1 else 0 end
        + case when l.second_sent_at is not null then 1 else 0 end) sent_count,
       '' reply, '' next_follow_up, l.status
from abandoned_checkout_leads l left join profiles p on p.id=l.user_id
where l.status not in ('converted','excluded')
union all
select coalesce(p.full_name,''), coalesce(nullif(p.target_exam,''),'Not set'),
       'Admin follow-up', '', 0, '',
       to_char(n.follow_up_date,'YYYY-MM-DD'), 'follow-up due'
from admin_user_notes n join profiles p on p.id=n.user_id
where n.follow_up_date is not null and n.follow_up_date <= current_date + 7""")
fups = cur.fetchall()
conn.close()

def score(l):
    if float(l["total_paid"] or 0) > 0 or l["pass_status"] == "PRO":
        return "Paid"
    if l["last_abandoned"]:
        try:
            d = datetime.strptime(l["last_abandoned"], "%Y-%m-%d %H:%M").date()
            if (today - d).days <= 7:
                return "Hot"
        except ValueError:
            pass
    return "Warm" if int(l["tests"] or 0) > 0 else "Cold"

for l in leads:
    l["score"] = score(l)

_info = json.loads(os.environ["DRIVE_SA_JSON"].strip())
if _info.get("refresh_token"):
    creds = UserCredentials.from_authorized_user_info(
        _info, scopes=["https://www.googleapis.com/auth/spreadsheets"])
else:
    creds = service_account.Credentials.from_service_account_info(
        _info, scopes=["https://www.googleapis.com/auth/spreadsheets"])
sheets = build("sheets", "v4", credentials=creds).spreadsheets()

def refresh(tab, clear_range, values):
    sheets.values().clear(spreadsheetId=SID, range=f"{tab}!{clear_range}").execute()
    sheets.values().update(spreadsheetId=SID, range=f"{tab}!A1",
                           valueInputOption="RAW",
                           body={"values": values}).execute()

lead_header = ["Name", "Email", "Phone (last 4)", "Exam", "Zone", "Signup (IST)", "Source",
               "Tests", "Last Active", "Pass", "Pass Expiry", "Total Paid (₹)", "Lead Score",
               "Tags", "Next Follow-up", "Consent: Email", "Consent: WhatsApp", "Consent: Push"]
lead_rows = [[l["full_name"] or "", l["email"] or "", l["phone_last4"] or "", l["exam"],
              l["zone"], l["signup_ist"], l["source"] or "Unknown", int(l["tests"] or 0),
              l["last_active"], l["pass_status"], l["pass_expiry"],
              float(l["total_paid"] or 0), l["score"], l["tags"], l["follow_up"],
              "Not asked", "Not asked", "Not asked"] for l in leads]
refresh("Leads_Users", "A1:R5000", [lead_header] + lead_rows)

pay_header = ["Date (IST)", "Student", "Email", "Plan", "List Price (₹)", "Wallet Off (₹)",
              "Coupon Off (₹)", "Paid (₹)", "Fee+GST (₹)", "Refund (₹)", "Net Bank (₹)",
              "Settlement Date", "Payment ID", "Status"]
def num(v):
    return float(v) if v is not None else ""
pay_rows = [[p["date_ist"], p["student"], p["email"], p["plan"], num(p["list_price_inr"]),
             float(p["wallet_used_inr"] or 0), num(p["coupon_discount_inr"]),
             float(p["paid"]), float(p["fee_gst"]) if p["status"] == "approved" else "",
             num(p["refund_amount_inr"]), num(p["net"]), p["settlement_date"],
             p["payment_id"], p["status"]] for p in pays]
refresh("Payments_Revenue", "A1:N5000", [pay_header] + pay_rows)

fup_header = ["Student", "Exam", "Segment", "Last Contact", "Messages Sent", "Reply",
              "Next Follow-up", "System Status"]
fup_rows = [[f["student"], f["exam"], f["segment"], f["last_contact"],
             int(f["sent_count"] or 0), f["reply"], f["next_follow_up"], f["status"]]
            for f in fups]
refresh("Followups", "A1:H5000", [fup_header] + fup_rows)

months = defaultdict(lambda: {"signups": 0, "payments": 0, "gross": 0.0, "net": 0.0, "abandoned": 0})
for l in leads:
    months[l["signup_ist"][:7]]["signups"] += 1
for p in pays:
    m = months[p["date_ist"][:7]]
    if p["status"] == "approved":
        m["payments"] += 1; m["gross"] += float(p["paid"])
        m["net"] += float(p["net"]) if p["net"] is not None else float(p["paid"])
    else:
        m["abandoned"] += 1
sum_rows = [["RailwayPrep — Revenue & Growth Summary"],
            ["Updated (IST):", now.strftime("%Y-%m-%d %H:%M"),
             "Note: Sheet sirf dekhne/hisaab ke liye hai, asal record database hai."],
            [],
            ["Kul Users", len(leads), "Paid Users",
             sum(1 for l in leads if float(l["total_paid"] or 0) > 0),
             "PRO Users", sum(1 for l in leads if l["pass_status"] == "PRO"),
             "Kul Revenue (₹)", sum(float(p["paid"]) for p in pays if p["status"] == "approved")],
            [],
            ["Month", "Naye Signup", "Payments", "Gross Revenue (₹)", "Net Bank (₹)",
             "Adhoore Checkout"]]
for m in sorted(months):
    v = months[m]
    sum_rows.append([m, v["signups"], v["payments"], v["gross"], v["net"], v["abandoned"]])
sum_rows += [[], ["Financial Year (Apr–Mar)", "Payments", "Gross Revenue (₹)"]]
fy = defaultdict(lambda: [0, 0.0])
for p in pays:
    if p["status"] == "approved":
        y, mo = int(p["date_ist"][:4]), int(p["date_ist"][5:7])
        key = f"FY {y if mo >= 4 else y-1}-{str((y+1 if mo >= 4 else y))[-2:]}"
        fy[key][0] += 1; fy[key][1] += float(p["paid"])
for k in sorted(fy):
    sum_rows.append([k, fy[k][0], fy[k][1]])
refresh("Summary_Daily_Monthly", "A1:H500", sum_rows)

days = [today - timedelta(days=i) for i in range(29, -1, -1)]
signup_by_day = Counter(l["signup_ist"][:10] for l in leads)
rev_by_day = defaultdict(float)
for p in pays:
    if p["status"] == "approved":
        rev_by_day[p["date_ist"][:10]] += float(p["paid"])
cd = [["Date", "Signups", "Revenue (₹)"]]
for d in days:
    cd.append([d.isoformat(), signup_by_day.get(d.isoformat(), 0),
               rev_by_day.get(d.isoformat(), 0)])
cd += [[], ["Funnel Stage", "Students"],
       ["Signup", len(leads)],
       ["Test Diya", sum(1 for l in leads if int(l["tests"] or 0) > 0)],
       ["Pass Liya (Paid)", sum(1 for l in leads if float(l["total_paid"] or 0) > 0)],
       [], ["Exam", "Users"]]
for k, v in Counter(l["exam"] or "Not set" for l in leads).most_common():
    cd.append([k, v])
cd += [[], ["Lead Score", "Users"]]
for k in ["Hot", "Warm", "Cold", "Paid"]:
    cd.append([k, sum(1 for l in leads if l["score"] == k)])
cd += [[], ["Source", "Users"]]
for k, v in Counter(l["source"] or "Unknown" for l in leads).most_common():
    cd.append([k, v])
cd += [[], ["Month", "Revenue (₹)", "Payments"]]
for m in sorted(months):
    cd.append([m, months[m]["gross"], months[m]["payments"]])
refresh("Chart_Data", "A1:C500", cd)

dash = [["RailwayPrep Dashboard"],
        ["Sheet sirf dekhne/hisaab ke liye hai — asal record website database hai. Sheet me haath se badlav website par nahi ayega. ✎ wale column tumhare hain, sync unhe nahi mitega."],
        ["Updated (IST):", now.strftime("%Y-%m-%d %H:%M")],
        [],
        ["Kul Users", "Paid Users", "Kul Revenue (₹)", "Aaj ke Signup", "Aaj ki Revenue (₹)"],
        [len(leads), sum(1 for l in leads if float(l["total_paid"] or 0) > 0),
         sum(float(p["paid"]) for p in pays if p["status"] == "approved"),
         signup_by_day.get(today.isoformat(), 0), rev_by_day.get(today.isoformat(), 0)]]
refresh("Dashboard", "A1:E6", dash)

print(f"sheet refresh done: {len(leads)} leads, {len(pays)} payments, {len(fups)} followups")
