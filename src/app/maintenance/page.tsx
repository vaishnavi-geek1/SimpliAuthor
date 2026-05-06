export default function MaintenancePage() {
    return (
        <div className="flex items-center justify-center h-screen bg-gray-100 text-center">
            <div className="bg-white p-10 max-w-md rounded-lg shadow">
                <h1 className="text-2xl font-semibold mb-4">
                    Application Temporarily Offline
                </h1>
                <p className="text-gray-600">
                    We are currently performing maintenance and the application will be
                    available shortly. Please try again after some time.
                </p>
            </div>
        </div>
    );
}