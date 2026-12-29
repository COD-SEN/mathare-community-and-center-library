// Provisions the initial super administrator account using the Supabase Admin API.
// Reads credentials from the environment so no password is stored in the repo.
//
//   ADMIN_USERNAME=admin ADMIN_PASSWORD='...' ADMIN_EMAIL=admin@example.org \
//     node scripts/provision-admin.mjs
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY
const username = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase()
const password = process.env.ADMIN_PASSWORD
const email = (process.env.ADMIN_EMAIL || 'admin@matharelibrary.org').trim().toLowerCase()
const fullName = process.env.ADMIN_FULL_NAME || 'Library Administrator'

if (!url || !serviceKey) {
  console.error('Supabase environment variables are missing')
  process.exit(1)
}
if (!password) {
  console.error('Set ADMIN_PASSWORD to provision the administrator account')
  process.exit(1)
}

const supabase = createClient(url, serviceKey, { auth: { persistSession: false } })

const { data: list, error: listError } = await supabase.auth.admin.listUsers({ page: 1, perPage: 200 })
if (listError) {
  console.error('Could not list auth users:', listError.message)
  process.exit(1)
}

let user = list.users.find((candidate) => candidate.email?.toLowerCase() === email)

if (!user) {
  const { data, error } = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  })
  if (error) {
    console.error('Could not create the administrator auth user:', error.message)
    process.exit(1)
  }
  user = data.user
} else {
  const { error } = await supabase.auth.admin.updateUserById(user.id, {
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  })
  if (error) {
    console.error('Could not update the administrator auth user:', error.message)
    process.exit(1)
  }
}

const { error: profileError } = await supabase.from('profiles').upsert(
  {
    id: user.id,
    full_name: fullName,
    email,
    username,
    role: 'super_admin',
    account_status: 'active',
    must_change_password: true,
  },
  { onConflict: 'id' },
)

if (profileError) {
  console.error('Could not provision the administrator profile:', profileError.message)
  process.exit(1)
}

console.log(`Administrator "${username}" is ready (${email}).`)
