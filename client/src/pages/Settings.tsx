import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Bell,
  Shield,
  Palette,
  Globe,
  Save,
  Eye,
  EyeOff,
  Lock,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { usersAPI } from "../services/api";
import toast from "react-hot-toast";

type Theme = "light" | "dark" | "auto";

const Settings = () => {
  const { user, updateUser } = useAuth();
  const { theme: currentTheme, setTheme } = useTheme();
  const [activeTab, setActiveTab] = useState("profile");
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [profileData, setProfileData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
  });

  const [appearance, setAppearance] = useState<{
    theme: Theme;
    language: string;
  }>({
    theme: currentTheme,
    language: "English",
  });

  const [preferences, setPreferences] = useState({
    currency: "USD",
    timezone: "UTC",
  });

  const [security, setSecurity] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
    showCurrentPassword: false,
    showNewPassword: false,
    showConfirmPassword: false,
  });

  const tabs = [
    { id: "profile", name: "Profile", icon: User },
    { id: "notifications", name: "Notifications", icon: Bell },
    { id: "security", name: "Security", icon: Shield },
    { id: "appearance", name: "Appearance", icon: Palette },
    { id: "preferences", name: "Preferences", icon: Globe },
  ];

  // Load user data and preferences on component mount
  useEffect(() => {
    loadUserData();
  }, [currentTheme]);

  // Debug logging for user currency
  useEffect(() => {
    console.log("Settings component - Current user:", user);
    console.log("Settings component - User currency:", user?.currency);
  }, [user]);

  const loadUserData = async () => {
    try {
      setIsLoading(true);

      // Load profile data
      const profileResponse = await usersAPI.getProfile();
      const userData = profileResponse.data.user;

      setProfileData({
        firstName: userData.firstName || "",
        lastName: userData.lastName || "",
        email: userData.email || "",
        phone: userData.phone || "",
      });

      // Load preferences
      const preferencesResponse = await usersAPI.getPreferences();
      const prefs = preferencesResponse.data.preferences;

      setNotifications({
        email: prefs.notifications?.email ?? true,
        push: prefs.notifications?.push ?? true,
        sms: prefs.notifications?.sms ?? false,
      });

      // Use theme from context if available, otherwise from preferences
      const themeFromPrefs = prefs.theme || "auto";
      const languageFromPrefs = prefs.language || "English";
      setAppearance({
        theme: themeFromPrefs,
        language: languageFromPrefs,
      });

      setPreferences({
        currency: prefs.currency || "USD",
        timezone: prefs.timezone || "UTC",
      });
    } catch (error: any) {
      console.error("Error loading user data:", error);
      toast.error("Failed to load user data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleProfileSave = async () => {
    setIsSaving(true);
    try {
      await usersAPI.updateProfile({
        firstName: profileData.firstName,
        lastName: profileData.lastName,
        phone: profileData.phone,
      });

      // Update the user context
      if (updateUser) {
        updateUser({
          ...user,
          firstName: profileData.firstName,
          lastName: profileData.lastName,
        });
      }

      toast.success("Profile updated successfully!");
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleNotificationsSave = async () => {
    setIsSaving(true);
    try {
      await usersAPI.updatePreferences({
        notifications: {
          email: notifications.email,
          push: notifications.push,
          sms: notifications.sms,
        },
      });
      toast.success("Notification preferences saved!");
    } catch (error: any) {
      toast.error("Failed to save notification preferences");
    } finally {
      setIsSaving(false);
    }
  };

  const handleAppearanceSave = async () => {
    setIsSaving(true);
    try {
      await usersAPI.updatePreferences({
        theme: appearance.theme,
        language: appearance.language,
      });

      // Update the user context with new appearance preferences
      updateUser({
        theme: appearance.theme,
        language: appearance.language,
      });

      // Update theme context
      setTheme(appearance.theme as Theme);

      toast.success("Appearance settings saved!");
    } catch (error: any) {
      toast.error("Failed to save appearance settings");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePreferencesSave = async () => {
    setIsSaving(true);
    try {
      console.log("Saving preferences:", {
        currency: preferences.currency,
        timezone: preferences.timezone,
      });

      await usersAPI.updatePreferences({
        currency: preferences.currency,
        timezone: preferences.timezone,
      });

      console.log("Preferences saved successfully");

      // Update the user context with new preferences
      updateUser({
        currency: preferences.currency,
        timezone: preferences.timezone,
      });

      console.log(
        "User context updated with new currency:",
        preferences.currency
      );

      toast.success("Preferences saved!");
    } catch (error: any) {
      console.error("Failed to save preferences:", error);
      toast.error("Failed to save preferences");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async () => {
    if (security.newPassword !== security.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    if (security.newPassword.length < 8) {
      toast.error("New password must be at least 8 characters long");
      return;
    }

    setIsSaving(true);
    try {
      await usersAPI.changePassword({
        currentPassword: security.currentPassword,
        newPassword: security.newPassword,
      });

      toast.success("Password changed successfully!");

      // Reset security form
      setSecurity((prev) => ({
        ...prev,
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      }));
    } catch (error: any) {
      toast.error(error.response?.data?.error || "Failed to change password");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage your account and preferences</p>
      </div>

      <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                activeTab === tab.id
                  ? "bg-white text-primary-600 shadow-sm"
                  : "text-gray-600 hover:text-gray-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      <div className="card">
        {activeTab === "profile" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900">
              Profile Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="form-label">First Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={profileData.firstName}
                  onChange={(e) =>
                    setProfileData((prev) => ({
                      ...prev,
                      firstName: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="form-label">Last Name</label>
                <input
                  type="text"
                  className="input-field"
                  value={profileData.lastName}
                  onChange={(e) =>
                    setProfileData((prev) => ({
                      ...prev,
                      lastName: e.target.value,
                    }))
                  }
                />
              </div>
              <div>
                <label className="form-label">Email</label>
                <input
                  type="email"
                  className="input-field"
                  value={profileData.email}
                  disabled
                />
              </div>
              <div>
                <label className="form-label">Phone</label>
                <input
                  type="tel"
                  className="input-field"
                  value={profileData.phone}
                  onChange={(e) =>
                    setProfileData((prev) => ({
                      ...prev,
                      phone: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
            <button
              onClick={handleProfileSave}
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </motion.div>
        )}

        {activeTab === "notifications" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900">
              Notification Preferences
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">
                    Email Notifications
                  </p>
                  <p className="text-sm text-gray-500">
                    Receive notifications via email
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={notifications.email}
                    onChange={(e) =>
                      setNotifications((prev) => ({
                        ...prev,
                        email: e.target.checked,
                      }))
                    }
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">
                    Push Notifications
                  </p>
                  <p className="text-sm text-gray-500">
                    Receive push notifications
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={notifications.push}
                    onChange={(e) =>
                      setNotifications((prev) => ({
                        ...prev,
                        push: e.target.checked,
                      }))
                    }
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">SMS Notifications</p>
                  <p className="text-sm text-gray-500">
                    Receive notifications via SMS
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={notifications.sms}
                    onChange={(e) =>
                      setNotifications((prev) => ({
                        ...prev,
                        sms: e.target.checked,
                      }))
                    }
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                </label>
              </div>
            </div>
            <button
              onClick={handleNotificationsSave}
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Preferences"}
            </button>
          </motion.div>
        )}

        {activeTab === "security" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900">
              Security Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="form-label">Current Password</label>
                <div className="relative">
                  <input
                    type={security.showCurrentPassword ? "text" : "password"}
                    className="input-field pr-10"
                    value={security.currentPassword}
                    onChange={(e) =>
                      setSecurity((prev) => ({
                        ...prev,
                        currentPassword: e.target.value,
                      }))
                    }
                    placeholder="Enter current password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() =>
                      setSecurity((prev) => ({
                        ...prev,
                        showCurrentPassword: !prev.showCurrentPassword,
                      }))
                    }
                  >
                    {security.showCurrentPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="form-label">New Password</label>
                <div className="relative">
                  <input
                    type={security.showNewPassword ? "text" : "password"}
                    className="input-field pr-10"
                    value={security.newPassword}
                    onChange={(e) =>
                      setSecurity((prev) => ({
                        ...prev,
                        newPassword: e.target.value,
                      }))
                    }
                    placeholder="Enter new password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() =>
                      setSecurity((prev) => ({
                        ...prev,
                        showNewPassword: !prev.showNewPassword,
                      }))
                    }
                  >
                    {security.showNewPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
              <div>
                <label className="form-label">Confirm New Password</label>
                <div className="relative">
                  <input
                    type={security.showConfirmPassword ? "text" : "password"}
                    className="input-field pr-10"
                    value={security.confirmPassword}
                    onChange={(e) =>
                      setSecurity((prev) => ({
                        ...prev,
                        confirmPassword: e.target.value,
                      }))
                    }
                    placeholder="Confirm new password"
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                    onClick={() =>
                      setSecurity((prev) => ({
                        ...prev,
                        showConfirmPassword: !prev.showConfirmPassword,
                      }))
                    }
                  >
                    {security.showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>
              <button
                onClick={handlePasswordChange}
                disabled={
                  isSaving ||
                  !security.currentPassword ||
                  !security.newPassword ||
                  !security.confirmPassword
                }
                className="btn-primary flex items-center gap-2 w-full"
              >
                <Lock className="h-4 w-4" />
                {isSaving ? "Changing Password..." : "Change Password"}
              </button>
            </div>
          </motion.div>
        )}

        {activeTab === "appearance" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900">Appearance</h3>
            <div className="space-y-4">
              <div>
                <label className="form-label">Theme</label>
                <select
                  className="input-field"
                  value={appearance.theme}
                  onChange={(e) =>
                    setAppearance((prev) => ({
                      ...prev,
                      theme: e.target.value as Theme,
                    }))
                  }
                >
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                  <option value="auto">Auto</option>
                </select>
              </div>
              <div>
                <label className="form-label">Language</label>
                <select
                  className="input-field"
                  value={appearance.language}
                  onChange={(e) =>
                    setAppearance((prev) => ({
                      ...prev,
                      language: e.target.value,
                    }))
                  }
                >
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="French">French</option>
                </select>
              </div>
            </div>
            <button
              onClick={handleAppearanceSave}
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Settings"}
            </button>
          </motion.div>
        )}

        {activeTab === "preferences" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <h3 className="text-lg font-semibold text-gray-900">Preferences</h3>
            <div className="space-y-4">
              <div>
                <label className="form-label">Currency</label>
                <select
                  className="input-field"
                  value={preferences.currency}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      currency: e.target.value,
                    }))
                  }
                >
                  <option value="USD">USD ($)</option>
                  <option value="EUR">EUR (€)</option>
                  <option value="GBP">GBP (£)</option>
                  <option value="CAD">CAD (C$)</option>
                  <option value="AUD">AUD (A$)</option>
                  <option value="JPY">JPY (¥)</option>
                  <option value="CHF">CHF (CHF)</option>
                  <option value="CNY">CNY (¥)</option>
                  <option value="INR">INR (₹)</option>
                  <option value="NGN">NGN (₦)</option>
                </select>
              </div>
              <div>
                <label className="form-label">Time Zone</label>
                <select
                  className="input-field"
                  value={preferences.timezone}
                  onChange={(e) =>
                    setPreferences((prev) => ({
                      ...prev,
                      timezone: e.target.value,
                    }))
                  }
                >
                  <option value="UTC">UTC</option>
                  <option value="America/New_York">America/New_York</option>
                  <option value="Europe/London">Europe/London</option>
                  <option value="Asia/Tokyo">Asia/Tokyo</option>
                  <option value="Australia/Sydney">Australia/Sydney</option>
                </select>
              </div>
            </div>
            <button
              onClick={handlePreferencesSave}
              disabled={isSaving}
              className="btn-primary flex items-center gap-2"
            >
              <Save className="h-4 w-4" />
              {isSaving ? "Saving..." : "Save Preferences"}
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default Settings;
