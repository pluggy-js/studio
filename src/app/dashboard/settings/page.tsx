
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Settings } from 'lucide-react';

export default function UserSettingsPage() {
  return (
    <div>
        <div className="mb-6">
            <h1 className="text-3xl font-bold font-headline flex items-center gap-3">
                <Settings/>
                Configuraciones de Usuario
            </h1>
            <p className="text-muted-foreground">
                Gestiona la configuración de tu cuenta.
            </p>
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Próximamente</CardTitle>
                <CardDescription>
                    Esta sección está en construcción. ¡Vuelve pronto para más funcionalidades!
                </CardDescription>
            </CardHeader>
            <CardContent>
                <p>Aquí podrás cambiar tu contraseña y otras preferencias.</p>
            </CardContent>
        </Card>
    </div>
  );
}
