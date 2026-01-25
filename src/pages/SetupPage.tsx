import SetupChecker from '../components/SetupChecker';

export default function SetupPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-blue-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-serif text-gray-800 mb-4">Setup Verification</h1>
          <p className="text-gray-600">
            Check the application setup status
          </p>
        </div>
        <SetupChecker />
      </div>
    </div>
  );
}

