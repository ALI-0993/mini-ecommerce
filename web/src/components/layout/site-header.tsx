'use client';

import Link from 'next/link';
import { Menu, ShoppingBag, UserRound } from 'lucide-react';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/drawer';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { setMobileMenuOpen } from '@/store/ui-slice';
import { selectCartCount, selectCartHydrated } from '@/features/cart/cart-slice';

const NAV_LINKS = [
  { href: '/products', label: 'Shop all' },
  { href: '/products?category=audio', label: 'Audio' },
  { href: '/products?category=wearables', label: 'Wearables' },
  { href: '/products?category=home-and-living', label: 'Home & Living' },
  { href: '/products?category=bags', label: 'Bags' },
];

export function SiteHeader() {
  const dispatch = useAppDispatch();
  const menuOpen = useAppSelector((s) => s.ui.mobileMenuOpen);
  const count = useAppSelector(selectCartCount);
  const hydrated = useAppSelector(selectCartHydrated);
  const closeMenu = () => dispatch(setMobileMenuOpen(false));

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-stone-50/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-4">
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="-ml-2 lg:hidden" aria-label="Open menu" onClick={() => dispatch(setMobileMenuOpen(true))}>
            <Menu className="size-5" />
          </Button>
          <Link href="/" className="font-display text-2xl tracking-tight text-stone-900">
            Nook
          </Link>
        </div>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="text-sm font-medium text-stone-600 transition-colors hover:text-stone-900">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1">
        <Link
          href="/admin/login"
          aria-label="Admin sign in"
          className="inline-flex h-10 items-center gap-2 rounded-full px-2.5 text-sm font-medium text-stone-600 transition-colors hover:bg-stone-100 hover:text-stone-900 sm:px-3"
        >
          <UserRound className="size-5" />
          <span className="hidden sm:inline">Sign in</span>
        </Link>
        <Link
          href="/cart"
          aria-label={hydrated ? `Cart, ${count} item${count === 1 ? '' : 's'}` : 'Cart'}
          className="relative -mr-2 inline-flex size-10 items-center justify-center rounded-full text-stone-800 transition-colors hover:bg-stone-100"
        >
          <ShoppingBag className="size-5" />
          {hydrated && count > 0 && (
            // key={count} remounts the badge so it pops whenever the quantity changes
            <span key={count} className="motion-pop absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-700 px-1 text-[11px] font-semibold text-white">
              {count > 99 ? '99+' : count}
            </span>
          )}
        </Link>
        </div>
      </Container>

      <Drawer open={menuOpen} onClose={closeMenu} title="Menu" side="left">
        <nav aria-label="Mobile">
          <ul className="space-y-1">
            {[...NAV_LINKS, { href: '/cart', label: hydrated && count > 0 ? `Cart (${count})` : 'Cart' }, { href: '/admin/login', label: 'Admin sign in' }].map((link) => (
              <li key={link.href}>
                <Link href={link.href} onClick={closeMenu} className="block rounded-xl px-3 py-3 text-base font-medium text-stone-800 hover:bg-stone-100">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </Drawer>
    </header>
  );
}