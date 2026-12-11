import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router'
import { Provider, useDispatch, useSelector } from 'react-redux';
import { store } from './store/store';
import { router } from './router/router';
import { useEffect } from 'react';
import { ToastProvider } from './components/ToastContext';
import { AdminToastProvider } from './components/admin/AdminToastContext';
import { syncBasketWithUser } from './store/basket.slice';

import { auth, db } from './firebase/firebase.config';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { loginSuccess, logoutSuccess, setAuthLoading } from './store/auth.slice';

const AppBootstrapper = () => {
    const dispatch = useDispatch();
    const { user, isLoggedIn, loading } = useSelector((state) => state.auth);

    // 1. MƏRKƏZİ AUTH OBSERVER: Firebase sessiyasını və Firestore rolunu dinləyir
    useEffect(() => {
        dispatch(setAuthLoading(true));

        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    const userDocSnap = await getDoc(doc(db, "users", firebaseUser.uid));
                    if (userDocSnap.exists()) {
                        dispatch(loginSuccess(userDocSnap.data()));
                    } else {
                        dispatch(loginSuccess({
                            uid: firebaseUser.uid,
                            email: firebaseUser.email,
                            name: firebaseUser.displayName || "",
                            role: "client",
                        }));
                    }
                } catch (error) {
                    console.error("User role fetch error:", error);
                    dispatch(logoutSuccess());
                }
            } else {
                dispatch(logoutSuccess());
            }
        });

        return () => unsubscribe();
    }, [dispatch]);

    // 2. SƏBƏT SİNXRONİZASİYASI
    useEffect(() => {
        if (!loading) {
            const currentUid = isLoggedIn && user ? user.uid : null;
            dispatch(syncBasketWithUser(currentUid));
        }
    }, [user, isLoggedIn, loading, dispatch]);

    return <RouterProvider router={router} />;
};

createRoot(document.getElementById('root')).render(
    <Provider store={store}>
        <ToastProvider>
            <AdminToastProvider>
                <AppBootstrapper />
            </AdminToastProvider>
        </ToastProvider>
    </Provider>
);