# Student email confirmation — Supabase + Vercel settings

Production URL: `https://mathari-community-center-library.vercel.app`
Project ref: `cmzlnfivuoepmwktjqgw`

The app uses `@supabase/ssr` (PKCE + cookie sessions). Confirmation links are
handled by `app/auth/confirm/route.ts` (also reachable at `/auth/callback` for
the v0 preview redirect proxy). It accepts both:

- `?token_hash=...&type=signup|email` → `verifyOtp()` (works in any browser or device)
- `?code=...` → `exchangeCodeForSession()` (PKCE, same browser that signed up)

## 1. Vercel environment variables

| Name | Environment | Value |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production | `https://mathari-community-center-library.vercel.app` |

`lib/auth/site-url.ts` builds `emailRedirectTo` from `NEXT_PUBLIC_SITE_URL`
(production) or `NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL` (v0 previews), so
confirmation emails never point at `localhost` outside local development.
If `NEXT_PUBLIC_SITE_URL` is not set in production, the app falls back to
`https://$VERCEL_PROJECT_PRODUCTION_URL`. Redeploy production after changing
the variable.

## 2. Supabase dashboard → Authentication → URL Configuration

Site URL:

```
https://mathari-community-center-library.vercel.app
```

Redirect URLs (add each one):

```
https://mathari-community-center-library.vercel.app/auth/confirm
https://mathari-community-center-library.vercel.app/auth/callback
http://localhost:3000/auth/confirm
http://localhost:3000/auth/callback
```

Keep the existing v0 preview redirect URL (`NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL`)
if it is already listed; do not remove it.

## 3. Supabase dashboard → Authentication → Providers → Email

- Email provider: enabled
- **Confirm email: enabled** (do not turn off)

## 4. Supabase dashboard → Authentication → Email Templates → Confirm signup

Replace the template body so links always carry the token hash and land on the
production callback. This avoids the PKCE limitation where a link only opens in
the browser that registered the account.

```html
<p>Hello,</p>
<p>Confirm your email address to activate your Mathare Community Centre Library student account.</p>
<p>
  <a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=signup&next=/student/dashboard">
    Confirm my email address
  </a>
</p>
<p>This link can be used once and expires in 1 hour. If you did not create an account, you can ignore this email.</p>
```

Make sure `.SiteURL` is the production domain from step 2. The default
`{{ .ConfirmationURL }}` also keeps working with this codebase (it redirects to
`/auth/confirm?code=...`), but it requires the student to open the link in the
same browser they registered in.

## 5. Database (already provisioned)

The Supabase project already contains everything the student portal reads, so
no schema change was applied:

- `public.profiles` — `id` (→ `auth.users.id`, cascade delete), `full_name`,
  `role public.app_role not null default 'student'` (`student | librarian | admin`),
  `school_name`, `created_at`
- RLS enabled, policy **"Read own profile"**: `SELECT` for `authenticated` where
  `auth.uid() = id`
- `public.handle_new_user()` (security definer, `search_path = ''`) plus the
  `on_auth_user_created` trigger on `auth.users`, which inserts a `student`
  profile for every new auth user using the sign-up metadata `full_name`
  (falling back to email) — the role always comes from the column default
- A backfill so existing auth users always have a profile row

`supabase/migrations/20261229000000_student_profiles.sql` mirrors that exact
schema for fresh environments. It only creates objects that are missing, so
running it against this project is a no-op that leaves the existing enum,
policies, grants and trigger untouched.

## 6. Troubleshooting: confirmation link still points at localhost

Supabase silently replaces any `emailRedirectTo` that is not on the Redirect
URLs allow-list with the **Site URL**. If the Site URL is still
`http://localhost:3000`, the email link becomes
`http://localhost:3000/?error=access_denied...` and shows `ERR_CONNECTION_REFUSED`
in a browser on any other machine — even when the app code is correct.

Check in this order:

1. Authentication → URL Configuration → **Site URL** is
   `https://mathari-community-center-library.vercel.app` (not localhost).
2. **Redirect URLs** includes
   `https://mathari-community-center-library.vercel.app/auth/confirm`
   and `.../auth/callback` exactly (no trailing slash).
3. The production deployment actually contains the callback routes:
   `GET https://mathari-community-center-library.vercel.app/auth/confirm`
   must return a redirect to `/auth/error?code=missing`, **not** 404. If it
   returns 404, publish/redeploy the current branch.
4. Only then register a fresh test student and open the new confirmation email.

`GET <project>/auth/v1/settings` (with the anon key) shows whether confirm
email is on: `"mailer_autoconfirm": false` means confirmation is required.
