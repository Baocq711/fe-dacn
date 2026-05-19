'use client';

import Link from 'next/link';
import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { subscribeAuthDialog, hideAuthDialog } from '@/lib/auth/auth-dialog';
import { AUTH_REQUIRED_MESSAGE } from '@/lib/auth/client-auth';

export default function AuthRequiredDialog() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const unsub = subscribeAuthDialog(
      () => setOpen(true),
      () => setOpen(false),
    );
    return unsub;
  }, []);

  return (
    <Dialog open={open} onOpenChange={(v) => setOpen(v)}>
      <DialogContent className='max-w-md'>
        <DialogHeader>
          <DialogTitle>Yêu cầu đăng nhập</DialogTitle>
          <DialogDescription>{AUTH_REQUIRED_MESSAGE}</DialogDescription>
        </DialogHeader>

        <DialogFooter>
          <Button
            variant='ghost'
            onClick={() => {
              hideAuthDialog();
            }}
          >
            Hủy
          </Button>

          <Link href='/auth/sign-in'>
            <Button onClick={() => hideAuthDialog()}>Đăng nhập</Button>
          </Link>

          {/* <Link href='/auth/sign-up'>
            <Button onClick={() => hideAuthDialog()}>Đăng ký</Button>
          </Link> */}
        </DialogFooter>

        <DialogClose />
      </DialogContent>
    </Dialog>
  );
}
