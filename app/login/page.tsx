import { LoginForm } from '@/components/auth/login-form'

export default function LoginPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] py-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Welcome Back
            </h1>
            <p className="text-muted-foreground">
              Sign in to your StudyAI account
            </p>
          </div>

          <div className="flex justify-center">
            <LoginForm />
          </div>
        </div>
      </div>
    </div>
  )
}
