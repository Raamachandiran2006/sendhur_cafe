'use client';

import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useFirestore } from '@/firebase';
import { getDistanceFromLatLonInKm } from '@/lib/location';
import type { ChargesType } from '@/lib/types';
import { Loader2, MapPinOff, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';

export default function LocationGate({ children }: { children: React.ReactNode }) {
    const db = useFirestore();
    const [status, setStatus] = useState<'checking' | 'in_range' | 'out_of_range' | 'permission_denied' | 'error' | 'not_configured' | 'closed'>('checking');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        if (!db) {
            setStatus('checking');
            return;
        };

        const checkLocationAndTime = async () => {
            let settings: ChargesType | null = null;

            try {
                const settingsRef = doc(db, 'settings', 'charges');
                const docSnap = await getDoc(settingsRef);
                if (docSnap.exists()) {
                    settings = docSnap.data() as ChargesType;
                }
            } catch (e) {
                console.error("Error fetching settings for location gate:", e);
                setErrorMessage('Could not verify service area settings.');
                setStatus('error');
                return;
            }
            
            // Time check
            if (settings?.startTime && settings?.closeTime) {
                const now = new Date();
                const [startHour, startMinute] = settings.startTime.split(':').map(Number);
                const [closeHour, closeMinute] = settings.closeTime.split(':').map(Number);
                
                const startTime = new Date();
                startTime.setHours(startHour, startMinute, 0, 0);

                const closeTime = new Date();
                closeTime.setHours(closeHour, closeMinute, 0, 0);
                
                // Handle overnight hours
                if (closeTime < startTime) {
                    closeTime.setDate(closeTime.getDate() + 1);
                    if (now < startTime) {
                        now.setDate(now.getDate() + 1);
                    }
                }

                if (now < startTime || now > closeTime) {
                    setErrorMessage(`We are currently closed. Our delivery hours are from ${settings.startTime} to ${settings.closeTime}.`);
                    setStatus('closed');
                    return;
                }
            }


            // Location check
            if (!settings || !settings.latitude || !settings.longitude || !settings.serviceRadius) {
                setStatus('not_configured');
                return;
            }

            if (!navigator.geolocation) {
                setStatus('permission_denied');
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude: userLat, longitude: userLon } = position.coords;
                    const { latitude: shopLat, longitude: shopLon, serviceRadius } = settings!;

                    const distance = getDistanceFromLatLonInKm(userLat, userLon, shopLat!, shopLon!);

                    if (distance <= serviceRadius!) {
                        setStatus('in_range');
                    } else {
                        setStatus('out_of_range');
                    }
                },
                (error) => {
                    console.warn(`Geolocation error: ${error.message}`);
                    setStatus('permission_denied');
                },
                { timeout: 5000 }
            );
        };

        checkLocationAndTime();
    }, [db]);


    if (status === 'in_range' || status === 'permission_denied' || status === 'not_configured') {
        return <>{children}</>;
    }

    if (status === 'checking') {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Checking service availability for your location...</p>
            </div>
        );
    }
    
    if (status === 'out_of_range' || status === 'error' || status === 'closed') {
        const Icon = status === 'closed' ? Clock : MapPinOff;
        const title = status === 'out_of_range' ? 'Service Unavailable' : 'We Are Closed';

        return (
            <div className="flex items-center justify-center min-h-screen p-4 bg-secondary">
                <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle className="flex flex-col items-center gap-4">
                            <Icon className="h-12 w-12 text-destructive" />
                            <span>{status === 'closed' ? 'We Are Closed' : 'Service Unavailable'}</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">
                            {status === 'out_of_range'
                                ? "We're sorry, but we do not currently deliver to your location."
                                : errorMessage || 'An unexpected error occurred.'}
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return null;
}
