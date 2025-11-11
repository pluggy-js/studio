import { UserDashboard } from "@/components/user/UserDashboard";
import { Suspense } from "react";

export default function DashboardPage() {
    return (
        <Suspense fallback={<div>Cargando dashboard...</div>}>
            <UserDashboard />
        </Suspense>
    );
}
