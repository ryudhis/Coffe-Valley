export default function Footer() {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <footer className="mt-auto border-t border-coffee-200 bg-coffee-100/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-coffee-500">
          <p className="font-medium text-coffee-700">
            {today}
          </p>
          <p className="text-coffee-400">
            © {new Date().getFullYear()} Coffee Valley. Internal Portal.
          </p>
        </div>
      </div>
    </footer>
  )
}
