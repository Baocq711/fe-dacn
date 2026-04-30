'use client';

import Image from 'next/image';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, RefreshCcw, Upload } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select';
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import ChangePasswordForm from '@/features/auth/components/ChangePasswordForm';
import { userData } from '@/lib/mockData/mockUsers';

const AccountPage = () => {
	const currentUser = userData[0];
	const fileInputRef = useRef<HTMLInputElement>(null);

	const [name, setName] = useState(currentUser?.name ?? '');
	const [email, setEmail] = useState(currentUser?.email ?? '');
	const [phone, setPhone] = useState(currentUser?.phone ?? '');
	const [role, setRole] = useState(currentUser?.role ?? '');
	const [showPassword, setShowPassword] = useState(false);
	const [openChangePassword, setOpenChangePassword] = useState(false);
	const [avatar, setAvatar] = useState<string>(
		currentUser?.img || 'https://placehold.co/96x96',
	);

	const roles = useMemo(
		() => Array.from(new Set(userData.map((user) => user.role))),
		[],
	);

	useEffect(() => {
		return () => {
			if (avatar.startsWith('blob:')) {
				URL.revokeObjectURL(avatar);
			}
		};
	}, [avatar]);

	const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];
		if (!file) return;

		const objectUrl = URL.createObjectURL(file);
		setAvatar((prev) => {
			if (prev.startsWith('blob:')) {
				URL.revokeObjectURL(prev);
			}
			return objectUrl;
		});
	};

	const handleCancel = () => {
		setName(currentUser?.name ?? '');
		setEmail(currentUser?.email ?? '');
		setPhone(currentUser?.phone ?? '');
		setRole(currentUser?.role ?? '');
		setAvatar(currentUser?.img || 'https://placehold.co/96x96');
	};

	const handleSave = () => {
		// Mock save action
		alert('Saved changes successfully.');
	};

	return (
		<div className='mt-6 rounded-lg bg-white px-6 py-6 shadow'>
			<div className='mb-6 flex items-center gap-4'>
				<Image
					src={avatar}
					alt={name || 'User avatar'}
					width={96}
					height={96}
					className='h-24 w-24 rounded-full object-cover'
					unoptimized
				/>

				<Input
					ref={fileInputRef}
					type='file'
					accept='image/*'
					className='hidden'
					onChange={handleAvatarChange}
				/>

				<Button
					type='button'
					onClick={() => fileInputRef.current?.click()}
					className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
				>
					<Upload className='mr-2 h-4 w-4' />
					Change Photo
				</Button>
			</div>

			<div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
				<div>
					<Label className='mb-2 block text-md text-gray-700'>Employee ID</Label>
					<Input value={currentUser?.employeeId ?? ''} readOnly />
				</div>

				<div>
					<Label className='mb-2 block text-md text-gray-700'>Role</Label>
					<Select
						value={role}
						onValueChange={setRole}
					>
						<SelectTrigger className='h-12 w-full'>
							<SelectValue placeholder='Select role' />
						</SelectTrigger>
						<SelectContent>
							{roles.map((item) => (
								<SelectItem key={item} value={item}>
									{item}
								</SelectItem>
							))}
						</SelectContent>
					</Select>
				</div>

				<div>
					<Label className='mb-2 block text-md text-gray-700'>Name</Label>
					<Input
						value={name}
						onChange={(e) => setName(e.target.value)}
					/>
				</div>

				<div>
					<Label className='mb-2 block text-md text-gray-700'>Password</Label>
					<div className='flex items-center gap-2'>
						<div className='relative flex-1'>
							<Input
								type={showPassword ? 'text' : 'password'}
								value={currentUser?.password ?? '********'}
								readOnly
								className='pr-10'
							/>
							<button
								type='button'
								onClick={() => setShowPassword((prev) => !prev)}
								className='absolute top-1/2 right-3 -translate-y-1/2 text-gray-400 hover:text-gray-600'
							>
								{showPassword ? (
									<EyeOff className='h-5 w-5' />
								) : (
									<Eye className='h-5 w-5' />
								)}
							</button>
						</div>

						<Button
							type='button'
							onClick={() => setOpenChangePassword(true)}
							className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
						>
							<RefreshCcw className='mr-2 h-4 w-4' />
							Change Password
						</Button>
					</div>
				</div>

				<div>
					<Label className='mb-2 block text-md text-gray-700'>Phone</Label>
					<Input
						value={phone}
						onChange={(e) => setPhone(e.target.value)}
					/>
				</div>

				<div>
					<Label className='mb-2 block text-md text-gray-700'>Email</Label>
					<Input
						value={email}
						onChange={(e) => setEmail(e.target.value)}
					/>
				</div>
			</div>

			<div className='mt-8 flex justify-end gap-4'>
				<Button
					type='button'
					variant='secondary'
					onClick={handleCancel}
				>
					Cancel
				</Button>
				<Button
					type='button'
					className='bg-[#ff786cff] text-white hover:bg-[#ff786cff]/90'
					onClick={handleSave}
				>
					Save Changes
				</Button>
			</div>

			<Dialog
				open={openChangePassword}
				onOpenChange={setOpenChangePassword}
			>
				<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-lg'>
					<DialogHeader>
						<DialogTitle>Change Password</DialogTitle>
					</DialogHeader>

					<ChangePasswordForm
						onSuccess={() => setOpenChangePassword(false)}
					/>
				</DialogContent>
			</Dialog>
		</div>
	);
};

export default AccountPage;
