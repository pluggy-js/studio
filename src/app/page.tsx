
import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-start pt-24 sm:justify-center sm:pt-0 p-8">
      <div className="flex flex-col items-center gap-4 mb-8">
        <div className="flex items-center gap-4">
            <svg
                width="64"
                height="64"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-primary h-12 w-12"
            >
                <path
                d="M85 50C85 71.2166 69.1105 88 50 88C33.6441 88 20.043 76.5445 16.1363 62.5H29.1352C32.4831 69.8331 40.5372 75 50 75C63.8071 75 75 63.8071 75 50C75 36.1929 63.8071 25 50 25C40.5372 25 32.4831 30.1669 29.1352 37.5H16.1363C20.043 23.4555 33.6441 12 50 12C69.1105 12 85 28.7834 85 50Z"
                fill="currentColor"
                />
                <circle cx="78" cy="50" r="14" fill="currentColor" />
            </svg>
           <h1 className="text-6xl font-headline font-bold text-primary">
                EDSA
            </h1>
        </div>
        <h1 className="text-4xl font-headline font-bold">
          EDSAFEST Trivia
        </h1>
        <p className="text-muted-foreground">Inicia sesión con tu legajo para unirte al evento</p>
      </div>
      <LoginForm />
    </main>
  );
}
