---
name: payments-wallet-ledger
description: >-
  Governs Pass Pro checkout plans, ₹10 Study Wallet partial redemption caps, Razorpay orders/webhooks,
  Telegram UPI UTR approval, and Google Sheets Income Ledger synchronization.
---

# Payments, Study Wallet & Income Ledger Parity

Use this skill when modifying `src/config/monetizationConfig.js`, `src/components/PassProModal.jsx`, `src/utils/studyWallet.js`, `src/utils/razorpayLoader.js`, `src/utils/paymentReceiptGenerator.js`, `supabase/functions/create-razorpay-order/index.ts`, `verify-razorpay-payment`, `razorpay-webhook`, `sheets-sync`, `supabase/functions/_shared/ledgerSync.ts`, or `automation/google_sheets/railwayprep_ledger_apps_script.js`.

## Authoritative Pricing & Wallet Invariants
1. **Single Source of Truth Across Client & Edge:**
   - Keep plan pricing and wallet caps identical between `src/utils/studyWallet.js` (`WALLET_PLAN_CAPS`), `src/config/monetizationConfig.js` (`MONETIZATION_CONFIG.payments`), and `supabase/functions/create-razorpay-order/index.ts` (`PLAN_CATALOG`, `COUPON_DISCOUNTS_INR`):
     - `cbat_express_15d`: `₹19`, max discount `₹0`, min payable `₹19`
     - `pass_pro_annual`: `₹49`, max discount `₹20`, min payable `₹29`
     - `maha_pack_vip`: `₹149`, max discount `₹50`, min payable `₹99`
   - 1-Year plans MUST never drop to `₹0` via wallet/coupon stacking.
2. **Wallet Deduction Across All 3 Approval Paths:**
   - Every payment approval path (`verify-razorpay-payment`, `razorpay-webhook`, and manual UPI UTR approval via `telegram-notify` / `admin_verify_payment`) MUST invoke `_deduct_wallet_for_payment(p_payment_id)` idempotently so wallet balance cannot be double-spent.
3. **Google Sheets Ledger & Receipt Sync:**
   - Ensure `sheets-sync`, `telegram-notify`, and `railwayprep_ledger_apps_script.js` stay field-compatible (`receipt_no`, `utr_reference`, `plan_key`, `wallet_used_inr`, `amount_inr`) and verify `RailwayPrep_Income_and_Users_Ledger` via `google-suite` MCP (`gsheet_read`).

## Verification Checklist
1. Run `node --test scripts/test_paramedical_and_wallet.mjs`.
2. Confirm Razorpay keys (`VITE_RAZORPAY_KEY_ID` / Edge secrets) and business KYC fields (`legalEntityName`, `registeredAddress`, `supportPhone`) are never populated with test/placeholder strings in production.
