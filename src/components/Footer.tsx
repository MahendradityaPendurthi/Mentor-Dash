const OWNER = 'MahendradityaPendurthi';
const OWNER_URL = 'https://www.linkedin.com/in/mahendraditya-pendurthi/';
const FIRST_YEAR = 2025;

export default function Footer() {
  return (
    <footer className="py-6 text-center text-sm text-slate-500">
      © {FIRST_YEAR}{' '}
      <a href={OWNER_URL} target="_blank" rel="noopener noreferrer" className="font-medium text-slate-700 hover:text-indigo-700 hover:underline">
        {OWNER}
      </a>
      . All rights reserved.
    </footer>
  );
}
