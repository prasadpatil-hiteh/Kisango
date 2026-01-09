'use client';

import { useEffect, useState } from "react";
import { useUser } from "@/lib/supabase/use-user";
import { getUserOrders } from "@/lib/supabase/db";
import type { Order } from "@/lib/types";

interface UseUserOrdersOptions {
    limit?: number;
}

export function useUserOrders(options?: UseUserOrdersOptions) {
    const { user } = useUser();
    const [orders, setOrders] = useState<Order[] | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<any | null>(null);

    useEffect(() => {
        if (!user) {
            setOrders(null);
            setIsLoading(false);
            return;
        }

        let cancelled = false;
        setIsLoading(true);
        setError(null);

        getUserOrders(user.id, options?.limit)
            .then((data) => { if (!cancelled) setOrders(data); })
            .catch((err) => { if (!cancelled) setError(err); })
            .finally(() => { if (!cancelled) setIsLoading(false); });

        return () => { cancelled = true; };
    }, [user, options?.limit]);

    return { orders, isLoading, error };
}
