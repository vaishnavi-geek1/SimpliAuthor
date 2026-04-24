
'use client';

import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Camera, Loader2, Save } from 'lucide-react';
import { getProfile, updateProfile, ProfileResponseDto } from '@/features/users/api/profile.api';
import { ImageCropper } from '@/components/ui/image-cropper';
import { API_BASE_URL } from '@/lib/api-client';

const profileSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  phone: z.string().min(1, 'Phone number is required'),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

import { useCookie } from "@/hooks/use-cookie";
import { User } from "@/types/course";
import { fetchAuthenticatedImage } from "@/lib/file-utils";

export default function ProfilePage() {
  const [profile, setProfile] = useState<ProfileResponseDto | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isCropperOpen, setIsCropperOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [user, setUser] = useCookie<User | null>("userData", null);

  const { toast } = useToast();

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phone: '',
    },
  });

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const data = await getProfile();
      setProfile(data);
      form.reset({
        firstName: data.firstName || '',
        lastName: data.lastName || '',
        phone: data.phoneNumber || '',
      });
      // Fetch authenticated image if exists
      if (data.profileImage?.fileUrl) {
        try {
          const blobUrl = await fetchAuthenticatedImage(`${API_BASE_URL}${data.profileImage.fileUrl}`);
          setPreviewUrl(blobUrl);
        } catch (error) {
          console.error('Failed to load profile image:', error);
        }
      }
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to load profile details.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getInitials = (firstName?: string, lastName?: string) => {
    return `${firstName?.[0] ?? ''}${lastName?.[0] ?? ''}`.toUpperCase();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate dimensions
      const img = new Image();
      const objectUrl = URL.createObjectURL(file);

      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        if (img.width < 300 || img.height < 300) {
          toast({
            variant: 'destructive',
            title: 'Image too small',
            description: 'Image is too small. Minimum dimension is 300 x 300px',
          });
          if (fileInputRef.current) fileInputRef.current.value = '';
          return;
        }

        // If valid, open cropper
        setSelectedImage(file);
        setIsCropperOpen(true);
      };

      img.src = objectUrl;
    }
  };

  const handleCropComplete = (croppedBlob: Blob) => {
    // Create a new File from the blob to send to API
    const croppedFile = new File([croppedBlob], "profile-avatar.jpg", { type: "image/jpeg" });
    setSelectedImage(croppedFile);

    // Create preview URL
    const url = URL.createObjectURL(croppedBlob);
    setPreviewUrl(url);
  };

  const onSubmit = async (data: ProfileFormValues) => {
    try {
      setIsSaving(true);

      const updatedProfile = await updateProfile({
        firstName: data.firstName,
        lastName: data.lastName,
        phoneNumber: data.phone,
        profileImage: selectedImage, // will be the cropped file if changed
        profileImageId: profile?.profileImageId || undefined
      });

      setProfile(updatedProfile);

      // Sync with cookie
      if (user) {
        const updatedUser: User = {
          ...user,
          firstName: updatedProfile.firstName,
          lastName: updatedProfile.lastName,
          phone: updatedProfile.phoneNumber,
          avatar: updatedProfile.profileImage?.fileUrl || user.avatar
        };
        setUser(updatedUser);
      }

      toast({
        title: 'Success',
        description: 'Profile information updated successfully.',
      });

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'There was an error updating your profile.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="container-fluid mx-auto p-4 md:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Your Profile</h1>
        <p className="text-muted-foreground">Manage your personal information.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>Update your photo and personal details here.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* Avatar and User Info Section */}
              <div className="flex items-center gap-6">
                <div className="relative">
                  <Avatar className="h-20 w-20 border-4 border-slate-300 shadow-sm">
                    <AvatarImage
                      src={previewUrl || ""}
                      alt={
                        profile
                          ? `${profile.firstName} ${profile.lastName} profile picture`
                          : "Profile picture"
                      }
                      className="object-cover"
                    />
                    <AvatarFallback className="text-2xl bg-primary text-primary-foreground">
                      {getInitials(form.getValues().firstName, form.getValues().lastName)}
                    </AvatarFallback>
                  </Avatar>

                  <label
                    htmlFor="avatar-upload"
                    className="absolute bottom-0 right-0 p-1.5 rounded-full bg-primary text-primary-foreground cursor-pointer hover:bg-primary/90 transition-colors shadow-md"
                    title="Change Profile Picture"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span className="sr-only">Change profile picture</span>
                    <input
                      id="avatar-upload"
                      type="file"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleFileChange}
                      ref={fileInputRef}
                    />
                  </label>
                </div>

                <div className="flex-1">
                  <h3 className="text-lg font-semibold">
                    {profile?.firstName} {profile?.lastName}
                  </h3>
                  <p className="text-sm text-muted-foreground">{profile?.email}</p>
                  <p className="text-xs text-muted-foreground uppercase mt-0.5">{profile?.role}</p>
                </div>
              </div>

              {/* Form Fields */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          First Name{" "}
                          <span
                            className="text-red-700 font-semibold"
                            aria-hidden="true"
                          >
                            *
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="John" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Last Name{" "}
                          <span
                            className="text-red-700 font-semibold"
                            aria-hidden="true"
                          >
                            *
                          </span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Doe" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Phone Number{" "}
                        <span
                          className="text-red-700 font-semibold"
                          aria-hidden="true"
                        >
                          *
                        </span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="+1234567890" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="flex justify-start">
                <Button type="submit" disabled={isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  <Save className="mr-2 h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>

      <ImageCropper
        imageFile={selectedImage}
        isOpen={isCropperOpen}
        onClose={() => {
          setIsCropperOpen(false);
          if (fileInputRef.current) fileInputRef.current.value = ''; // Reset input to allow re-selecting same file logic
        }}
        onCropComplete={handleCropComplete}
      />
    </div>
  );
}
