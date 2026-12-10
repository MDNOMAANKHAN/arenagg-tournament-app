import UpdatePasswordForm from './UpdatePasswordForm';

export const metadata = { title: 'Update Password | ARENAGG', robots: { index: false, follow: false } };

export default function UpdatePasswordPage() {
  return <main className="mx-auto flex min-h-[70vh] w-full max-w-md flex-col justify-center px-4 py-12 text-white"><p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-cyan-300">Player account security</p><h1 className="mb-6 text-3xl font-black">Choose a new password</h1><UpdatePasswordForm /></main>;
}
