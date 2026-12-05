# Issue #103 – Sign-Up Page Automation Coverage

## Execution Summary

- Manual testing: 40 test cases completed.
- Automation framework: Playwright + JavaScript.
- Automated test cases: 22.
- Browser/device projects: Chromium, Firefox, WebKit, Pixel 5, iPhone 16 Pro, Mobile Firefox.
- Note: Mobile Firefox uses the desktop Firefox engine at a 390 × 844 viewport; it is not native mobile-device emulation.
- Total executions: 132.
- Latest execution: 132 passed, 0 failed.
- Execution duration: 4.9 minutes.
- Target: https://test-saayam.netlify.app/signup

## Automated Coverage

| Test ID | Scenario | Status |
|---|---|---|
| TC-SU-001 | Sign-up page loads and button initially disabled | PASS |
| TC-SU-002 | Required sign-up fields are visible | PASS |
| TC-SU-007 | First name required validation and Sign Up remains disabled | PASS |
| TC-SU-008 | Last name required validation and Sign Up remains disabled | PASS |
| TC-SU-010 | Invalid email rejected by browser validation | PASS |
| TC-SU-014 | Country selection | PASS |
| TC-SU-016 | Phone country-code selection | PASS |
| TC-SU-017 | Invalid phone validation | PASS |
| TC-SU-019 | Weak password requirements | PASS |
| TC-SU-025 | Password mismatch validation | PASS |
| TC-SU-026 | Password visibility toggle shows and hides password | PASS |
| TC-SU-027 | Confirm-password visibility toggle shows and hides password | PASS |
| TC-SU-028 | Terms checkbox and form eligibility | PASS |
| TC-SU-029 | Terms and Conditions link expected destination href | PASS |
| TC-SU-030 | Valid form enables Sign Up button | PASS |
| TC-SU-032 | Login navigation | PASS |
| TC-SU-033–036 | Responsive layout at 320, 768, 1024, 1440px | PASS |
| TC-SU-037 | Keyboard navigation reaches Sign Up button | PASS |
| TC-SU-038 | Keyboard checkbox interaction | PASS |

## Validation Notes

- TC-SU-010 verifies the browser's native email validity state. It does not verify application-level inline validation or assert that the Sign Up button is disabled.
- BRD section D2 leaves the expected disabled-versus-enabled button behavior pending Product/UI clarification.
- TC-SU-029 verifies the expected href; it does not verify the destination page's content.
- Responsive coverage includes four viewport sizes per project.

## Not Yet Automated

| Test ID | Scenario | Reason |
|---|---|---|
| TC-SU-003–006 | Input fields and empty-field scenarios | Additional assertions needed |
| TC-SU-009 | Invalid name characters | Additional validation coverage needed |
| TC-SU-011 | Valid email | Additional assertion needed |
| TC-SU-012 | Duplicate email | Approved existing test account required |
| TC-SU-013, 015 | Dropdown inspection | Additional assertions needed |
| TC-SU-018 | Valid phone | Additional assertion needed |
| TC-SU-020–024 | Individual password rules and strong password | Additional assertions needed |
| TC-SU-031 | Registration and OTP flow | Approved test account and OTP access required |
| TC-SU-039 | Validation-message presentation | Additional assertions needed |
| TC-SU-040 | Refresh and form persistence | Additional assertions needed |

## Additional Scope Not Yet Automated

- OTP expiry and resend cooldown.
- Backend/API error handling.
- Server-side validation and security checks.
- Duplicate phone validation.

## Execution Rules

- Keep manual and automation results separate.
- Mark a test PASS only when its assertions verify expected behavior.
- Do not create real accounts or send registration requests during negative tests.
- Use request interception or mocking for safe submission-validation tests.
- OTP and duplicate-account scenarios require approved test data and access.
- Record unverified scenarios as NOT AUTOMATED or BLOCKED, not PASS.
