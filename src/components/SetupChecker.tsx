import { CheckCircle } from 'lucide-react';

export default function SetupChecker() {
  return (
    <div className="bg-white/90 backdrop-blur-sm rounded-xl p-8">
      <div className="flex items-center gap-3 mb-6">
        <CheckCircle className="w-6 h-6 text-green-600" />
        <h2 className="text-2xl font-serif text-gray-800">Setup Status</h2>
      </div>
      
      <div className="space-y-4">
        <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
          <CheckCircle className="w-5 h-5 text-green-600" />
          <div>
            <p className="font-medium text-green-800">Application Ready</p>
            <p className="text-sm text-green-600">Using static data from lib/data.ts</p>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-amber-50 rounded-lg border border-amber-200">
          <p className="text-sm text-amber-800">
            <strong>Note:</strong> This application uses static data. To modify content, edit the data files directly.
          </p>
        </div>
      </div>
    </div>
  );
}
