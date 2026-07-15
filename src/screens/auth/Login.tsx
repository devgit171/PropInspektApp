import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  FlatList,
  Dimensions,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ToastAndroid,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import Ionicons from 'react-native-vector-icons/Ionicons'
import { useAuthApis } from '../../apis/useAuthApis'
import { useUserDetails } from '../../store/useUserDetails'
import useFCMToken from '../../utils/useFCMToken'

const { width } = Dimensions.get('window')

const COLORS = {
  primary: '#1C2646',
  accent: '#D14732',
  white: '#FFFFFF',
  lightGray: '#F5F5F5',
  gray: '#9E9E9E',
  darkGray: '#666666',
}

const sliderData = [
  {
    id: '1',
    image: 'https://cdn-icons-png.flaticon.com/512/2920/2920277.png',
    title: 'Property Inspections',
    subtitle: 'Conduct thorough on-site inspections with detailed checklists',
  },
  
  {
    id: '3',
    image: 'https://cdn-icons-png.flaticon.com/512/3655/3655622.png',
    title: 'Report & Track',
    subtitle: 'Generate detailed inspection reports and track issues',
  },
]

export default function Login() {
  const { setUserDetails, setAccessToken } = useUserDetails()
  const { login, data: loginResponse, loading:loginLoading, apiError } = useAuthApis()

  const navigation = useNavigation()
    const { fcmToken, loading, error } = useFCMToken();
console.log("fcmToken==>",fcmToken);

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const flatListRef = useRef(null)

  useEffect(() => {
    const interval = setInterval(() => {
      let nextIndex = activeIndex + 1
      if (nextIndex >= sliderData.length) {
        nextIndex = 0
      }
      flatListRef.current?.scrollToIndex({
        index: nextIndex,
        animated: true,
      })
      setActiveIndex(nextIndex)
    }, 3500)

    return () => clearInterval(interval)
  }, [activeIndex])

  useEffect(() => {
    console.log("loginResponse",loginResponse);
    
    if (loginResponse?.success === true) {
      setAccessToken(loginResponse?.token)
      setUserDetails(loginResponse?.data)
      ToastAndroid.show(loginResponse?.message,ToastAndroid.LONG)
      navigation.replace('Protected', { screen: 'Dashboard' })
    }
    else if (loginResponse?.success === false){
      ToastAndroid.show(loginResponse?.message,ToastAndroid.LONG)

    }
  }, [loginResponse])

  const validate = (): boolean => {
    const newErrors: { email?: string; password?: string } = {}

    if (!email.trim()) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email'
    }

    if (!password.trim()) {
      newErrors.password = 'Password is required'
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleLogin = useCallback(() => {
    if (!validate()) return

    const payload = {
      email: email.trim(),
      password: password,
      deviceToken: fcmToken || '',
    }

    login({ payload })
  }, [email, password, fcmToken, login])

  const renderItem = ({ item }: any) => (
    <View style={[styles.card, { width: width - 80 }]}>
      <Image source={{ uri: item.image }} style={styles.slideImage} />
      <Text style={styles.slideTitle}>{item.title}</Text>
      <Text style={styles.slideSubtitle}>{item.subtitle}</Text>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>

          </View>

          {/* Slider */}
          <View style={styles.sliderSection}>
            <FlatList
              ref={flatListRef}
              data={sliderData}
              renderItem={renderItem}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              onMomentumScrollEnd={(event) => {
                const index = Math.round(
                  event.nativeEvent.contentOffset.x / width
                )
                setActiveIndex(index)
              }}
              snapToInterval={width - 60}
              decelerationRate="fast"
              contentContainerStyle={{ paddingHorizontal: 10 }}
            />

            {/* Dots */}
            <View style={styles.dotContainer}>
              {sliderData.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    activeIndex === index && styles.activeDot,
                  ]}
                />
              ))}
            </View>
          </View>

          {/* Login Section */}
          <View style={styles.loginSection}>
  

            {apiError && (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle" size={18} color={COLORS.accent} />
                <Text style={styles.errorBannerText}>
                  {typeof apiError === 'string' ? apiError : 'Login failed. Please try again.'}
                </Text>
              </View>
            )}

            {/* Email Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Email Address</Text>
              <View
                style={[
                  styles.inputContainer,
                  errors.email && styles.inputError,
                ]}
              >
                <Ionicons
                  name="mail-outline"
                  size={20}
                  color={errors.email ? COLORS.accent : COLORS.gray}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Enter your email"
                  placeholderTextColor={COLORS.gray}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoCorrect={false}
                  value={email}
                  onChangeText={(text) => {
                    setEmail(text)
                    if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }))
                  }}
                  style={styles.input}
                />
              </View>
              {errors.email && (
                <Text style={styles.errorText}>{errors.email}</Text>
              )}
            </View>

            {/* Password Input */}
            <View style={styles.inputWrapper}>
              <Text style={styles.inputLabel}>Password</Text>
              <View
                style={[
                  styles.inputContainer,
                  errors.password && styles.inputError,
                ]}
              >
                <Ionicons
                  name="lock-closed-outline"
                  size={20}
                  color={errors.password ? COLORS.accent : COLORS.gray}
                  style={styles.inputIcon}
                />
                <TextInput
                  placeholder="Enter your password"
                  placeholderTextColor={COLORS.gray}
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text)
                    if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }))
                  }}
                  style={styles.input}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  style={styles.eyeIcon}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={COLORS.gray}
                  />
                </TouchableOpacity>
              </View>
              {errors.password && (
                <Text style={styles.errorText}>{errors.password}</Text>
              )}
            </View>

            {/* Login Button */}
            <TouchableOpacity
              style={[styles.button, loginLoading && styles.buttonDisabled]}
              onPress={handleLogin}
              disabled={loginLoading}
              activeOpacity={0.8}
            >
              {loginLoading ? (
                <ActivityIndicator color={COLORS.white} size="small" />
              ) : (
                <>
                  <Text style={styles.buttonText}>Sign In</Text>
                  <Ionicons
                    name="arrow-forward"
                    size={18}
                    color={COLORS.white}
                    style={{ marginLeft: 8}}
                  />
                </>
              )}
            </TouchableOpacity>

            {/* Footer Links */}
            <View style={styles.footerLinks}>
              <TouchableOpacity>
                <Text style={styles.forgotPassword}>Forgot Password?</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 10,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  appName: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 1,
  },
  tagline: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginTop: 6,
    letterSpacing: 0.5,
  },
  sliderSection: {
    marginTop: 20,
    marginBottom: 10,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 28,
    alignItems: 'center',
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  slideImage: {
    width: 100,
    height: 100,
    marginBottom: 16,
    resizeMode: 'contain',
  },
  slideTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 6,
    textAlign: 'center',
  },
  slideSubtitle: {
    fontSize: 13,
    color: COLORS.darkGray,
    textAlign: 'center',
    lineHeight: 18,
  },
  dotContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 16,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.3)',
    marginHorizontal: 4,
  },
  activeDot: {
    backgroundColor: COLORS.accent,
    width: 24,
  },
  loginSection: {
    marginTop: 20,
    paddingHorizontal: 24,
  },
  welcomeText: {
    color: COLORS.white,
    fontSize: 24,
    fontWeight: '700',
  },
  loginSubtext: {
    color: COLORS.gray,
    fontSize: 14,
    marginTop: 4,
    marginBottom: 24,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(209,71,50,0.12)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 16,
  },
  errorBannerText: {
    color: COLORS.accent,
    fontSize: 13,
    marginLeft: 8,
    flex: 1,
  },
  inputWrapper: {
    marginBottom: 16,
  },
  inputLabel: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 52,
  },
  inputError: {
    borderWidth: 1.5,
    borderColor: COLORS.accent,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.primary,
  },
  eyeIcon: {
    padding: 4,
  },
  errorText: {
    color: COLORS.accent,
    fontSize: 12,
    marginTop: 6,
    marginLeft: 4,
  },
  button: {
    backgroundColor: COLORS.accent,
    paddingVertical: 16,
    borderRadius: 12,
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  forgotPassword: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '500',
    textDecorationLine: 'underline',
  },
    logoImage: {
    width: 180,
    height: 120,
  },
})
