"use client";

import { ChangeEvent, useState } from "react";
import { useAuthStore } from "@/store/authStore";
import { Button } from "@/components/ui/button";
import { Moon, Sun, ChevronRight, KeyRound, Loader2 } from "lucide-react";
import { useTheme } from "next-themes";
import { auth } from "@/lib/firebase/config";
import { getFirebaseErrorMessage } from "@/lib/firebase/errors";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function ProfilePage() {
  const { user, signOut } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const isDarkTheme = theme === "dark";

  // Modals state
  const [isSignOutOpen, setIsSignOutOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);

  // Password state
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const handleToggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleConfirmSignOut = async () => {
    setIsSignOutOpen(false);
    await signOut();
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email || !auth.currentUser) return;
    
    if (newPassword !== confirmNewPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(auth.currentUser, credential);
      await updatePassword(auth.currentUser, newPassword);
      
      toast.success("Password changed successfully!");
      setIsChangePasswordOpen(false);
      
      // Clear fields
      setOldPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (error) {
      let msg = getFirebaseErrorMessage(error, "Failed to change password");
      if (typeof error === "object" && error !== null && "code" in error && error.code === "auth/invalid-credential") {
        msg = "Incorrect old password.";
      }
      toast.error(msg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const settingsOptions = [
    { 
      icon: isDarkTheme ? Sun : Moon,
      label: isDarkTheme ? "Light Mode" : "Dark Mode",
      onClick: handleToggleTheme,
      rightElement: <div className={cn("w-10 h-6 rounded-full transition-colors relative", isDarkTheme ? "bg-primary" : "bg-muted")}>
        <div className={cn("absolute top-1 w-4 h-4 rounded-full bg-white transition-all", isDarkTheme ? "left-5" : "left-1")} />
      </div>
    },
    { 
      icon: KeyRound, 
      label: "Change Password", 
      onClick: () => setIsChangePasswordOpen(true)
    },
  ];

  return (
    <div className="flex flex-col items-center pb-8 px-1">
      <div className="w-full bg-card border border-border rounded-xl p-6 flex flex-col items-center shadow-sm mb-6">
        <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center text-3xl font-semibold mb-4">
          {user?.displayName?.charAt(0)?.toUpperCase() || user?.email?.charAt(0)?.toUpperCase() || "U"}
        </div>
        <h2 className="text-xl font-semibold mb-1">
          {user?.displayName || "User"}
        </h2>
        <p className="text-muted-foreground text-sm">
          {user?.email}
        </p>
      </div>

      <div className="w-full bg-card border border-border rounded-xl shadow-sm mb-6 overflow-hidden">
        {settingsOptions.map((option, index) => (
          <button 
            key={index}
            className="w-full flex items-center justify-between p-4 hover:bg-accent/50 transition-colors border-b border-border last:border-b-0"
            onClick={option.onClick}
          >
            <div className="flex items-center space-x-3">
              <option.icon className="w-5 h-5 text-muted-foreground" />
              <span className="font-medium text-sm">{option.label}</span>
            </div>
            {option.rightElement || <ChevronRight className="w-4 h-4 text-muted-foreground" />}
          </button>
        ))}
      </div>
      
      <Button 
        variant="destructive" 
        className="w-full"
        onClick={() => setIsSignOutOpen(true)}
      >
        Sign Out
      </Button>

      {/* Sign Out Confirmation Dialog */}
      <Dialog open={isSignOutOpen} onOpenChange={setIsSignOutOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Sign Out</DialogTitle>
            <DialogDescription>
              Are you sure you want to sign out of your account?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setIsSignOutOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmSignOut}>
              Sign Out
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Change Password Dialog */}
      <Dialog open={isChangePasswordOpen} onOpenChange={setIsChangePasswordOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Change Password</DialogTitle>
            <DialogDescription>
              Enter your current password and a new password to update it.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleChangePassword} className="space-y-4 py-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Old Password</label>
              <PasswordInput 
                value={oldPassword}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setOldPassword(e.target.value)}
                placeholder="Current password"
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">New Password</label>
              <PasswordInput 
                value={newPassword}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setNewPassword(e.target.value)}
                placeholder="New password"
                required 
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Confirm New Password</label>
              <PasswordInput 
                value={confirmNewPassword}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setConfirmNewPassword(e.target.value)}
                placeholder="Confirm new password"
                required 
              />
            </div>
            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsChangePasswordOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={isChangingPassword || !oldPassword || !newPassword || !confirmNewPassword}>
                {isChangingPassword ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Update Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
