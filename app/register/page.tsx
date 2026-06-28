import { RegisterForm } from '@/components/auth/register-form'

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-8rem)] py-12">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="mx-auto">
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-foreground mb-2">
              Create Your Account
            </h1>
            <p className="text-muted-foreground">
              Join thousands of students mastering their studies with AI
            </p>
          </div>

          <div className="flex justify-center">
            <RegisterForm />
          </div>
        </div>
      </div>
    </div>
  )
}
