import { CircleFadingArrowUp } from "lucide-react";

export default function Page() {
    return (
        <>
        <div className="flex h-screen items-center justify-center flex-col gap-4">
            <CircleFadingArrowUp className="h-16 w-16 text-muted-foreground" />
            <h2 className="text-xl font-semibold">Upgrade to Higher Plans to Unlock</h2>
            <p className="text-muted-foreground">These features is only available for Essential, Growth & Enterprise plan</p>
        </div>
        </>
    )
}