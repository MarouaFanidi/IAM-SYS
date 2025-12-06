import LoginForm from "./components/LoginForm"


function Home() {
  return (
    <div className="flex justify-center items-center h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="max-w-md w-full mx-4">
        <h2 className="text-3xl font-bold text-center uppercase mb-6">Login</h2>
        <div className="p-6 rounded-lg overflow-hidden shadow-lg bg-white">
          <LoginForm />
        </div>
      </div>
    </div>
  )
}

export default Home
