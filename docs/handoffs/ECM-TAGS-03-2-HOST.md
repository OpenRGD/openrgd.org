# ECM-TAGS-03.2 — OpenRGD host companion

ECM PR https://github.com/equipe-suite/ecm/pull/84 is the source of provider configuration, publication, consent and transport authorization. This companion prepares the host only; it is not authorization to enable GA4.

The default CSP stays byte-identical. ECM_GA4_STANDARD_CSP=true permits the documented standard Google Analytics origins (not Ads-specific origins). It is deployment configuration controlled by the release operator, never a visitor or editor approval. The Google guidance also lists *.google.com for connect-src; allowing these hosts is not proof of no ad-linked processing. Require vendor settings evidence and controlled network acceptance before setting the flag. No unsafe-eval, generic HTTPS or wildcard-all permission, tag prelude, hardcoded measurement IDs or second loader. The existing ECM-only source ownership validation checks both exact CSP profiles.

After a committed Next route path, the navigation component calls the existing ECM.notifyNavigation() without arguments. ECM observes current path itself; no host consent, query/fragment, event or authority payload. Initial load and deduplication remain ECM's responsibility.

Keep this PR draft and the production flag absent until ECM's actual lease, publication and operational release are commissioned; then coordinate a controlled host build and verify live headers. Do not send real test events without consent or use production properties as synthetic fixtures. Canonical openrgd.org first; aliases require explicit assessment. Rollback: unset flag/redeploy and revoke ECM authority; CSP alone does not stop already loaded SDKs.

Reference: https://developers.google.com/tag-platform/security/guides/csp (Google Analytics without Ads features).
