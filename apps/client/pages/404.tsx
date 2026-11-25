export default function customError() {
  return (
    <div className="flex flex-col justify-center items-center h-screen px-4 text-center">
      <img src="/login.svg" width="420" alt="ServiceHub" className="mb-6" />
      <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">
        Page Not Found
      </h1>
      <p className="text-sm text-slate-500 mt-2 mb-6">
        The page you are looking for does not exist or has been moved.
      </p>
      <a
        href="/"
        className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
      >
        Back to Dashboard
      </a>
    </div>
  );
}
