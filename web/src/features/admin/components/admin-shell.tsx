'use client';

import { useCallback, useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, LogOut, Menu, Package, Store } from 'lucide-react';
import { toast } from 'sonner';
import { adminMeQuery, type AdminUser } from '../auth/api';
import { adminKeys } from '../keys';
import { ApiError, tokenStorage } from '@/lib/api-client';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setMobileMenuOpen } from '@/store/ui-slice';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { ErrorState } from '@/components/ui/error-state';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/cn';

const NAV = [
  { href: '/admin/products', label: 'Products', icon: Package },
  { href: '/admin/orders', label: 'Orders', icon: ClipboardList },
  { href: '/', label: 'View store', icon: Store },
];

const subscribeNoop = () => () => {};

type SignOutReason ='logout' | 'expired' | 'missing';

export function AdminShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const dispatch = useAppDispatch();
  const navOpen = useAppSelector((s) => s.ui.mobileMenuOpen);

  // undefined = not checked yet (localStorage only exists after mount)
  // Server snapshot is undefined; the browser reads localStorage after hydration
  const token = useSyncExternalStore<string | null | undefined>(
    subscribeNoop,
    tokenStorage.get,
    () => undefined,
  );

  // The token is only trusted after the API confirms it via /auth/me
  const me = useQuery({ ...adminMeQuery(), enabled: !!token });

  const redirecting = useRef(false);
  const signOut = useCallback(
    (reason: SignOutReason) => {
      if (redirecting.current) return;
      redirecting.current = true;
      tokenStorage.clear();
      router.replace(reason === 'logout' ? '/admin/login' : `/admin/login?next=${encodeURIComponent(pathname)}`);
      queryClient.removeQueries({ queryKey: adminKeys.all }); // never leave admin data in memory
      if (reason === 'logout') toast.success('Signed out');
      if (reason === 'expired') toast.error('Your session has expired. Please sign in again.');
    },
    [pathname, queryClient, router],
  );

  useEffect(() => {
    if (token === null) signOut('missing');
  }, [token, signOut]);

  useEffect(() => {
    if (me.error instanceof ApiError && me.error.status === 401) signOut('expired');
  }, [me.error, signOut]);

  useEffect(() => {
    const onUnauthorized = () => signOut('expired');
    window.addEventListener('admin:unauthorized', onUnauthorized);
    return () => window.removeEventListener('admin:unauthorized', onUnauthorized);
  }, [signOut]);

  const closeNav = () => dispatch(setMobileMenuOpen(false));

  if (me.isError && !(me.error instanceof ApiError && me.error.status === 401)) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20">
        <ErrorState title="Can't reach the server" message={me.error.message} onRetry={() => me.refetch()} />
      </div>
    );
  }

  // Render nothing protected until the session is verified → no flash of admin UI
  if (!me.data) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="size-6 text-stone-400" />
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-stone-100/60 lg:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-stone-200 bg-white lg:sticky lg:top-0 lg:flex lg:h-dvh">
        <div className="flex items-center gap-2 px-6 py-5">
          <Link href="/admin/products" className="font-display text-2xl">Nook</Link>
          <span className="rounded-md bg-stone-900 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">Admin</span>
        </div>
        <div className="flex-1 px-3">
          <NavLinks pathname={pathname} />
        </div>
        <AccountBox admin={me.data} onLogout={() => signOut('logout')} />
      </aside>

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-stone-200 bg-white/90 px-2 backdrop-blur lg:hidden">
          <Button variant="ghost" size="icon" aria-label="Open navigation" onClick={() => dispatch(setMobileMenuOpen(true))}>
            <Menu className="size-5" />
          </Button>
          <span className="font-display text-xl">Nook Admin</span>
          <span className="size-10" aria-hidden />
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>

      <Drawer open={navOpen} onClose={closeNav} title="Nook Admin" side="left">
        <NavLinks pathname={pathname} onNavigate={closeNav} />
        <div className="mt-6 border-t border-stone-200">
          <AccountBox admin={me.data} onLogout={() => signOut('logout')} />
        </div>
      </Drawer>
    </div>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <ul className="space-y-1">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href !== '/' && pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              onClick={onNavigate}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                active ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
              )}
            >
              <Icon className="size-4" />
              {label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function AccountBox({ admin, onLogout }: { admin: AdminUser; onLogout: () => void }) {
  return (
    <div className="flex items-center gap-3 border-t border-stone-200 p-4">
      <div className="flex size-9 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800">
        {admin.name.charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-stone-900">{admin.name}</p>
        <p className="truncate text-xs text-stone-500">{admin.email}</p>
      </div>
      <Button variant="ghost" size="icon" aria-label="Sign out" onClick={onLogout}>
        <LogOut className="size-4" />
      </Button>
    </div>
  );
}