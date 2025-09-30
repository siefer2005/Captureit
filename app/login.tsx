import { useRouter } from 'expo-router';
import React from 'react';
import { Button, ImageBackground, StyleSheet, Text, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';

export default function LoginScreen() {
  const router = useRouter();
  return (
    <ImageBackground
      source={require('@/assets/images/camera.jpg')}
      style={styles.background}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

      <View style={styles.container}>
      <View style={styles.header}>
        
        <ThemedText type="title" style={styles.title}>Capture & Share</ThemedText>
        <ThemedText type="title" style={styles.titleFaded}>Your Moments</ThemedText>
        
      </View>
      
      <View style={styles.card}>
        <ThemedText style={styles.cardTitle}>Ready to start?</ThemedText>
        <ThemedText style={styles.cardSub}>Sign in with Google to access your gallery</ThemedText>

        <Button 
          title="Continue with Google" 
          onPress={() => {
            // TODO: Implement Google sign-in
            router.replace('/(tabs)');
          }}
          color="#fff"
        />

        <View style={styles.featureRow}>
        <View style={styles.feature}>
          <View style={styles.featureIconWrap}>
          <Text style={styles.emoji}>📷</Text>
          </View>
          <Text style={styles.featureLabel}>Camera Capture</Text>
        </View>

        <View style={styles.feature}>
          <View style={styles.featureIconWrap}>
          <Text style={styles.emoji}>📤</Text>
          </View>
          <Text style={styles.featureLabel}>Upload Files</Text>
        </View>

        <View style={styles.feature}>
          <View style={styles.featureIconWrap}>
          <Text style={styles.emoji}>💬</Text>
          </View>
          <Text style={styles.featureLabel}>Add Captions</Text>
        </View>
        </View>
      </View>

      <ThemedText style={styles.footerText}>
        Start capturing memories and building your visual story today
      </ThemedText>

      
      </View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: 'black',
    justifyContent: 'flex-start',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  container: {
    flex: 1,
    paddingHorizontal: 10,
    justifyContent: 'center',
    alignItems: 'center',     
  },
  brandBadge: {
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: '#ffffff22',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  brandIcon: {
    width: 28,
    height: 28,
    resizeMode: 'contain',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    color: '#fff',
    fontSize: 32,
    lineHeight: 38,
    textAlign: 'center',
  },
  titleFaded: {
    color: '#fff',
    opacity: 0.8,
    fontSize: 32,
    lineHeight: 38,
    marginBottom: 10,
    textAlign: 'center',
  },
  subtitle: {
    color: '#fff',
    opacity: 0.9,
    textAlign: 'center',
  },
  subtitleSmall: {
    color: '#fff',
    opacity: 0.9,
    marginTop: 4,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#111111aa',
    borderRadius: 16,
    padding: 20,
    marginTop: 12,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 4,
  },
  cardSub: {
    color: '#ffffffcc',
    textAlign: 'center',
    marginBottom: 14,
  },
  googleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
    paddingVertical: 12,
    borderRadius: 10,
    marginHorizontal: 8,
    marginBottom: 16,
  },
  googleIcon: {
    width: 18,
    height: 18,
    marginRight: 10,
    tintColor: Colors.light.text,
  },
  googleLabel: {
    color: '#111',
    fontWeight: '600',
  },
  featureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  feature: {
    alignItems: 'center',
    flex: 1,
  },
  featureIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: '#ffffff10',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
    alignSelf: 'center',
  },
  emoji: {
    fontSize: 18,
  },
  featureLabel: {
    color: '#ffffffcc',
    fontSize: 12,
  },
  footerText: {
    color: '#ffffffcc',
    textAlign: 'center',
    marginTop: 16,
  },
  skipLink: {
    alignSelf: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  skipText: {
    color: Colors.light.tint,
  },
});


