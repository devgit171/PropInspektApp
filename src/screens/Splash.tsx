import React, { useEffect, useRef } from 'react'
import {
  View,
  Text,
  Animated,
  Dimensions,
  StyleSheet,
  Image,
} from 'react-native'
import LinearGradient from 'react-native-linear-gradient'
import { SafeAreaView } from 'react-native-safe-area-context'
import { useNavigation } from '@react-navigation/native'
import { useUserDetails } from '../store/useUserDetails'

const { width, height } = Dimensions.get('window')

const RED = '#DC2626'
const RED_DARK = '#B91C1C'

const LETTERS = ['F', 'I', 'E', 'L', 'D', '', 'P', 'R', 'O']

export default function Splash() {
  const { accessToken } = useUserDetails()
  const navigation = useNavigation()

  const logoScale = useRef(new Animated.Value(0)).current
  const logoOpacity = useRef(new Animated.Value(0)).current
  const glowAnim = useRef(new Animated.Value(0.3)).current
  const titleBlockOpacity = useRef(new Animated.Value(0)).current
  const titleBlockY = useRef(new Animated.Value(40)).current
  const accentWidth = useRef(new Animated.Value(0)).current
  const taglineOpacity = useRef(new Animated.Value(0)).current
  const taglineY = useRef(new Animated.Value(20)).current
  const loaderAnim = useRef(new Animated.Value(0)).current
  const pulse1 = useRef(new Animated.Value(0)).current
  const pulse2 = useRef(new Animated.Value(0)).current
  const pulse3 = useRef(new Animated.Value(0)).current

  const letterAnims = useRef(LETTERS.map(() => new Animated.Value(0))).current

  useEffect(() => {
    const baseDelay = 250

    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1,
        friction: 3,
        tension: 45,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.loop(
        Animated.sequence([
          Animated.timing(glowAnim, {
            toValue: 0.8,
            duration: 2200,
            useNativeDriver: false,
          }),
          Animated.timing(glowAnim, {
            toValue: 0.3,
            duration: 2200,
            useNativeDriver: false,
          }),
        ]),
      ),
      Animated.timing(titleBlockY, {
        toValue: 0,
        duration: 700,
        delay: baseDelay,
        useNativeDriver: true,
      }),
      Animated.timing(titleBlockOpacity, {
        toValue: 1,
        duration: 500,
        delay: baseDelay,
        useNativeDriver: true,
      }),
      Animated.timing(accentWidth, {
        toValue: 1,
        duration: 600,
        delay: baseDelay + 300,
        useNativeDriver: false,
      }),
      Animated.parallel([
        Animated.timing(taglineOpacity, {
          toValue: 1,
          duration: 500,
          delay: baseDelay + 550,
          useNativeDriver: true,
        }),
        Animated.timing(taglineY, {
          toValue: 0,
          duration: 500,
          delay: baseDelay + 550,
          useNativeDriver: true,
        }),
      ]),
      Animated.loop(
        Animated.sequence([
          Animated.timing(loaderAnim, {
            toValue: 1,
            duration: 1600,
            useNativeDriver: false,
          }),
          Animated.timing(loaderAnim, {
            toValue: 0,
            duration: 1600,
            useNativeDriver: false,
          }),
        ]),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse1, { toValue: 1, duration: 3000, useNativeDriver: true }),
          Animated.timing(pulse1, { toValue: 0, duration: 3000, useNativeDriver: true }),
        ]),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse2, { toValue: 1, duration: 4000, delay: 1200, useNativeDriver: true }),
          Animated.timing(pulse2, { toValue: 0, duration: 4000, delay: 1200, useNativeDriver: true }),
        ]),
      ),
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulse3, { toValue: 1, duration: 3500, delay: 600, useNativeDriver: true }),
          Animated.timing(pulse3, { toValue: 0, duration: 3500, delay: 600, useNativeDriver: true }),
        ]),
      ),
    ]).start()

    LETTERS.forEach((_, i) => {
      Animated.timing(letterAnims[i], {
        toValue: 1,
        duration: 400,
        delay: baseDelay + 70 + i * 60,
        useNativeDriver: true,
      }).start()
    })
  }, [])

  useEffect(() => {
    if (accessToken) {
      setTimeout(() => {
        // @ts-ignore
        navigation.replace('Protected', { screen: 'Dashboard' })
      }, 2000)
    } else {
      setTimeout(() => {
        // @ts-ignore
        navigation.replace('Auth', { screen: 'Login' })
      }, 3000)
    }
  }, [accessToken])

  const glowSize = glowAnim.interpolate({
    inputRange: [0.3, 0.8],
    outputRange: [width * 0.45, width * 0.8],
  })
  const glowOp = glowAnim.interpolate({
    inputRange: [0.3, 0.8],
    outputRange: [0.1, 0.25],
  })
  const accentW = accentWidth.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 90],
  })
  const loaderW = loaderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['15%', '92%'],
  })

  const renderDot = (anim: Animated.Value, left?: number, right?: number) => {
    const y = anim.interpolate({ inputRange: [0, 1], outputRange: [0, -28] })
    const op = anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.1, 0.5, 0.1] })
    return (
      <Animated.View
        style={[
          styles.dot,
          {
            transform: [{ translateY: y }],
            opacity: op,
            left,
            right,
          },
        ]}
      />
    )
  }

  return (
    <View style={styles.root}>
    <LinearGradient
      colors={['#07111F', '#0D1B34', '#12294D']}
      style={StyleSheet.absoluteFill}
    />
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.centerWrap}>
        <Animated.View
          style={[
            styles.glow,
            { width: glowSize, height: glowSize, opacity: glowOp },
          ]}
        />

        {renderDot(pulse1, width * 0.2)}
        {renderDot(pulse2, undefined, width * 0.22)}
        {renderDot(pulse3, width * 0.5)}

        <Animated.View
          style={[
            styles.logoContainer,
            { opacity: logoOpacity, transform: [{ scale: logoScale }] },
          ]}
        >
          {/* <LinearGradient
            colors={[RED, RED_DARK]}
            style={styles.logoBox}
          > */}
            <Image
              source={require('../assets/logo.jpeg')}
              style={styles.logoImage}
              resizeMode="cover"
            />
          {/* </LinearGradient> */}
        </Animated.View>

        <Animated.View
          style={{
            opacity: titleBlockOpacity,
            transform: [{ translateY: titleBlockY }],
            alignItems: 'center',
          }}
        >
          <View style={styles.titleRow}>
            {LETTERS.map((letter, i) => {
              if (letter === '') {
                return <View key={i} style={{ width: 12 }} />
              }
              return (
                <Animated.Text
                  key={i}
                  style={[
                    styles.titleLetter,
                    {
                      opacity: letterAnims[i],
                      transform: [{
                        translateY: letterAnims[i].interpolate({
                          inputRange: [0, 1],
                          outputRange: [35, 0],
                        }),
                      }],
                    },
                  ]}
                >
                  {letter}
                </Animated.Text>
              )
            })}
          </View>

          <Animated.View style={[styles.accentLine, { width: accentW }]} />
        </Animated.View>

        <Animated.View
          style={{
            opacity: taglineOpacity,
            transform: [{ translateY: taglineY }],
            marginTop: 16,
            flexDirection: 'row',
            alignItems: 'center',
          }}
        >
          <View style={styles.taglineDot} />
          <Text style={styles.tagline}>by Propinspekt</Text>
          <View style={styles.taglineDot} />
        </Animated.View>

        <View style={styles.loaderWrapper}>
          <Animated.View style={[styles.loaderFill, { width: loaderW }]} />
        </View>

        <Text style={styles.footer}>Smart Property Management</Text>
      </View>
    </SafeAreaView>
    </View>
  )
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#07111F',
  },
  safeArea: {
    flex: 1,
  },
  centerWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
    borderRadius: width,
    backgroundColor: 'rgba(220,38,38,0.12)',
  },
  dot: {
    position: 'absolute',
    top: height * 0.32,
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: RED,
  },
  logoContainer: {
    marginBottom: 30,
  },
  logoBox: {
    width: 300,
    height: 200,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: RED,
    shadowOpacity: 0.5,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 10 },
    elevation: 18,
  },
  logoImage: {
    width: 300,
    height: 200,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  titleLetter: {
    fontSize: 34,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
  accentLine: {
    height: 3.5,
    borderRadius: 2,
    backgroundColor: RED,
    marginTop: 10,
  },
  taglineDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: RED,
    marginHorizontal: 8,
  },
  tagline: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '700',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  loaderWrapper: {
    position: 'absolute',
    bottom: 100,
    width: 200,
    height: 4,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  loaderFill: {
    height: '100%',
    backgroundColor: RED,
    borderRadius: 20,
  },
  footer: {
    position: 'absolute',
    bottom: 50,
    fontSize: 11,
    color: 'rgba(255,255,255,0.2)',
    fontWeight: '600',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
})
