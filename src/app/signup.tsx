import { useState } from 'react';
import { Stack, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { supabase } from '@/utils/supabase';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// Supabase email codes are 6 digits by default (the length can be set to 6–10 in the dashboard)
const OTP_REGEX = /^\d{6,10}$/;

type PasswordFieldProps = {
  label: string;
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  editable: boolean;
  autoComplete?: 'new-password' | 'current-password';
};

function EmailField({
  value,
  onChangeText,
  editable,
}: {
  value: string;
  onChangeText: (text: string) => void;
  editable: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>Email</Text>
      <TextInput
        style={styles.input}
        placeholder="you@example.com"
        placeholderTextColor="#9CA3AF"
        value={value}
        onChangeText={onChangeText}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        editable={editable}
      />
    </View>
  );
}

function PasswordField({
  label,
  placeholder,
  value,
  onChangeText,
  editable,
  autoComplete = 'new-password',
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.passwordContainer}>
        <TextInput
          style={styles.passwordInput}
          placeholder={placeholder}
          placeholderTextColor="#9CA3AF"
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoComplete={autoComplete}
          editable={editable}
        />
        <Pressable
          onPress={() => setVisible((prev) => !prev)}
          style={styles.eyeButton}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={
            visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`
          }
        >
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={20}
            color="#6B7280"
          />
        </Pressable>
      </View>
    </View>
  );
}

export default function SignUpScreen() {
  const router = useRouter();

  const [mode, setMode] = useState<'signup' | 'signin' | 'verify'>('signup');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const switchMode = (nextMode: 'signup' | 'signin' | 'verify') => {
    setMode(nextMode);
    setOtp('');
    setError(null);
    setInfoMessage(null);
    setSuccessMessage(null);
  };

  const getValidatedEmail = () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.');
      return null;
    }
    return trimmedEmail;
  };

  const getConfiguredClient = () => {
    if (!supabase) {
      setError(
        'Supabase is not configured. Check EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY in .env.local.'
      );
      return null;
    }
    return supabase;
  };

  const handleSignUp = async () => {
    setError(null);
    setInfoMessage(null);
    setSuccessMessage(null);

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError('Please enter your full name.');
      return;
    }

    const trimmedEmail = getValidatedEmail();
    if (!trimmedEmail) return;

    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    const client = getConfiguredClient();
    if (!client) return;

    setSubmitting(true);

    const { data, error: signUpError } = await client.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: trimmedName,
        },
      },
    });

    setSubmitting(false);

    if (signUpError) {
      setError(signUpError.message);
      return;
    }

    // Email confirmation turned off in Supabase: the user is signed in straight away
    if (data.session) {
      setSuccessMessage('Account created and signed in!');
      return;
    }

    // Supabase returns a user with no identities (and sends no code) when the email is already registered
    if (data.user?.identities?.length === 0) {
      setError('An account with this email already exists.');
      return;
    }

    switchMode('verify');
    setInfoMessage(
      `We sent a verification code to ${trimmedEmail}. Check your inbox and spam folder.`
    );
  };

  const handleSignIn = async () => {
    setError(null);
    setInfoMessage(null);

    const trimmedEmail = getValidatedEmail();
    if (!trimmedEmail) return;

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    const client = getConfiguredClient();
    if (!client) return;

    setSubmitting(true);

    const { error: signInError } = await client.auth.signInWithPassword({
      email: trimmedEmail,
      password,
    });

    setSubmitting(false);

    if (signInError) {
      if (signInError.code === 'email_not_confirmed') {
        switchMode('verify');
        setInfoMessage(
          'Your email is not verified yet. Enter the code from your email or tap Resend code.'
        );
        return;
      }
      setError(signInError.message);
      return;
    }

    router.replace('/profile');
  };

  const handleVerifyOtp = async () => {
    setError(null);
    setInfoMessage(null);

    const trimmedEmail = getValidatedEmail();
    if (!trimmedEmail) return;

    if (!OTP_REGEX.test(otp)) {
      setError('Please enter the code from your email.');
      return;
    }

    const client = getConfiguredClient();
    if (!client) return;

    setSubmitting(true);

    const { data, error: verifyError } = await client.auth.verifyOtp({
      email: trimmedEmail,
      token: otp,
      type: 'email',
    });

    setSubmitting(false);

    if (verifyError) {
      setError(verifyError.message);
      return;
    }

    setSuccessMessage(
      data.session
        ? 'Your email is verified and you are signed in.'
        : 'Your email is verified.'
    );
  };

  const handleResendCode = async () => {
    setError(null);
    setInfoMessage(null);

    const trimmedEmail = getValidatedEmail();
    if (!trimmedEmail) return;

    const client = getConfiguredClient();
    if (!client) return;

    setSubmitting(true);

    const { error: resendError } = await client.auth.resend({
      type: 'signup',
      email: trimmedEmail,
    });

    setSubmitting(false);

    if (resendError) {
      setError(resendError.message);
      return;
    }

    setOtp('');
    setInfoMessage(
      `If an unverified account exists for ${trimmedEmail}, a new code has been sent. Check your inbox and spam folder.`
    );
  };

  const screenTitle =
    mode === 'verify'
      ? 'Verify Email'
      : mode === 'signin'
        ? 'Sign In'
        : 'Create Account';

  const heroIcon =
    mode === 'verify'
      ? 'mail-open-outline'
      : mode === 'signin'
        ? 'log-in-outline'
        : 'person-add-outline';

  const heroHeading =
    mode === 'verify'
      ? 'Verify Your Email'
      : mode === 'signin'
        ? 'Welcome Back'
        : 'Join Fresh Mart';

  const heroSubheading =
    mode === 'verify'
      ? 'Enter the verification code we emailed you.'
      : mode === 'signin'
        ? 'Sign in to your Fresh Mart account.'
        : 'Create your account for 10-minute grocery delivery.';

  return (
    <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
      <Stack.Screen
        options={{
          title: screenTitle,
          headerShown: true,
        }}
      />

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <View style={styles.logoCircle}>
              <Ionicons name={heroIcon} size={30} color="#18181B" />
            </View>
            <Text style={styles.heading}>{heroHeading}</Text>
            <Text style={styles.subheading}>{heroSubheading}</Text>
          </View>

          {successMessage ? (
            <View style={styles.successCard}>
              <Ionicons name="checkmark-circle" size={44} color="#16A34A" />
              <Text style={styles.successTitle}>You&apos;re all set!</Text>
              <Text style={styles.successText}>{successMessage}</Text>
              <Pressable
                style={styles.primaryButton}
                onPress={() => router.replace('/profile')}
              >
                <Text style={styles.primaryButtonText}>To Profile</Text>
              </Pressable>
            </View>
          ) : mode === 'verify' ? (
            <View style={styles.form}>
              <EmailField
                value={email}
                onChangeText={setEmail}
                editable={!submitting}
              />

              <View style={styles.field}>
                <Text style={styles.label}>Verification Code</Text>
                <TextInput
                  style={[styles.input, styles.otpInput]}
                  placeholder="Enter code"
                  placeholderTextColor="#9CA3AF"
                  value={otp}
                  onChangeText={(text) => setOtp(text.replace(/\D/g, ''))}
                  keyboardType="number-pad"
                  textContentType="oneTimeCode"
                  autoComplete="one-time-code"
                  maxLength={10}
                  editable={!submitting}
                />
              </View>

              {error ? <Text style={styles.errorText}>{error}</Text> : null}
              {infoMessage ? (
                <Text style={styles.infoText}>{infoMessage}</Text>
              ) : null}

              <Pressable
                style={[
                  styles.primaryButton,
                  submitting && styles.buttonDisabled,
                ]}
                onPress={handleVerifyOtp}
                disabled={submitting}
                accessibilityRole="button"
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>Verify Email</Text>
                )}
              </Pressable>

              <Pressable
                onPress={handleResendCode}
                disabled={submitting}
                style={styles.switchModeButton}
                accessibilityRole="button"
              >
                <Text style={styles.switchModeText}>
                  Didn&apos;t get a code?{' '}
                  <Text style={styles.switchModeLink}>Resend code</Text>
                </Text>
              </Pressable>

              <Pressable
                onPress={() => switchMode('signup')}
                disabled={submitting}
                style={styles.switchModeButton}
                accessibilityRole="button"
              >
                <Text style={styles.switchModeText}>
                  Need a new account?{' '}
                  <Text style={styles.switchModeLink}>Sign up</Text>
                </Text>
              </Pressable>
            </View>
          ) : mode === 'signin' ? (
            <View style={styles.form}>
              <EmailField
                value={email}
                onChangeText={setEmail}
                editable={!submitting}
              />

              <PasswordField
                label="Password"
                placeholder="Enter your password"
                value={password}
                onChangeText={setPassword}
                editable={!submitting}
                autoComplete="current-password"
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <Pressable
                style={[
                  styles.primaryButton,
                  submitting && styles.buttonDisabled,
                ]}
                onPress={handleSignIn}
                disabled={submitting}
                accessibilityRole="button"
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>Sign In</Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => switchMode('signup')}
                disabled={submitting}
                style={styles.switchModeButton}
                accessibilityRole="button"
              >
                <Text style={styles.switchModeText}>
                  Need a new account?{' '}
                  <Text style={styles.switchModeLink}>Sign up</Text>
                </Text>
              </Pressable>
            </View>
          ) : (
            <View style={styles.form}>
              <View style={styles.field}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your full name"
                  placeholderTextColor="#9CA3AF"
                  value={fullName}
                  onChangeText={setFullName}
                  autoCapitalize="words"
                  autoComplete="name"
                  editable={!submitting}
                />
              </View>

              <EmailField
                value={email}
                onChangeText={setEmail}
                editable={!submitting}
              />

              <PasswordField
                label="Password"
                placeholder="Minimum 8 characters"
                value={password}
                onChangeText={setPassword}
                editable={!submitting}
              />

              <PasswordField
                label="Confirm Password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!submitting}
              />

              {error ? <Text style={styles.errorText}>{error}</Text> : null}

              <Pressable
                style={[
                  styles.primaryButton,
                  submitting && styles.buttonDisabled,
                ]}
                onPress={handleSignUp}
                disabled={submitting}
                accessibilityRole="button"
              >
                {submitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>Sign Up</Text>
                )}
              </Pressable>

              <Pressable
                onPress={() => switchMode('signin')}
                disabled={submitting}
                style={styles.switchModeButton}
                accessibilityRole="button"
              >
                <Text style={styles.switchModeText}>
                  Already have an account?{' '}
                  <Text style={styles.switchModeLink}>Sign in</Text>
                </Text>
              </Pressable>
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  hero: {
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 28,
  },
  logoCircle: {
    width: 68,
    height: 68,
    borderRadius: 34,
    backgroundColor: '#FACC15',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 14,
  },
  heading: {
    fontSize: 24,
    fontWeight: '700',
    color: '#18181B',
  },
  subheading: {
    marginTop: 6,
    fontSize: 14,
    color: '#6B7280',
    textAlign: 'center',
  },
  form: {
    gap: 16,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#18181B',
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: '#18181B',
    backgroundColor: '#F9FAFB',
  },
  otpInput: {
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 6,
    textAlign: 'center',
  },
  passwordContainer: {
    height: 50,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingLeft: 14,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9FAFB',
  },
  passwordInput: {
    flex: 1,
    fontSize: 15,
    color: '#18181B',
    paddingVertical: 0,
  },
  eyeButton: {
    padding: 6,
  },
  errorText: {
    fontSize: 14,
    color: '#DC2626',
    textAlign: 'center',
  },
  infoText: {
    fontSize: 14,
    color: '#15803D',
    textAlign: 'center',
  },
  primaryButton: {
    height: 52,
    borderRadius: 12,
    backgroundColor: '#16A34A',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    paddingHorizontal: 24,
  },
  switchModeButton: {
    paddingVertical: 10,
    alignItems: 'center',
  },
  switchModeText: {
    fontSize: 14,
    color: '#6B7280',
  },
  switchModeLink: {
    fontSize: 14,
    fontWeight: '700',
    color: '#16A34A',
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  successCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: '#BBF7D0',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 10,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#18181B',
  },
  successText: {
    fontSize: 14,
    color: '#374151',
    textAlign: 'center',
    marginBottom: 8,
  },
});
