import MicIcon from '@/components/icons/MicIcon';
import { ThemedText } from '@/components/themed-text';
import { Colors } from '@/constants/theme';
import * as ImagePicker from 'expo-image-picker';
// Speech recognition is imported dynamically in toggleMic to avoid native module errors on unsupported runtimes
import React, { useMemo, useRef, useState } from 'react';
import { Animated, Easing, Image, Modal, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableWithoutFeedback, View, useWindowDimensions } from 'react-native';

export default function HomeScreen() {
  const initialData = useMemo(() => {
    const sources = [
      require('@/assets/images/car7.jpg'),
      require('@/assets/images/car6.jpg'),
      require('@/assets/images/car5.jpg'),
      require('@/assets/images/car4.jpg'),
      require('@/assets/images/car3.jpg'),
      require('@/assets/images/car2.jpg'),
      require('@/assets/images/car1.jpg'),
    ];
    return sources.map((src) => {
      const resolved = Image.resolveAssetSource(src);
      const aspectRatio = resolved.width && resolved.height ? resolved.width / resolved.height : 1;
      return { source: src, aspectRatio };
    });
  }, []);

  const [items, setItems] = useState(initialData);

  const { width } = useWindowDimensions();
  const gap = 12;
  const horizontalPadding = 10;
  const columnWidth = (width - horizontalPadding * 2 - gap) / 2;

  const columns = useMemo(() => {
    const left: { source: any; height: number }[] = [];
    const right: { source: any; height: number }[] = [];
    let leftHeight = 0;
    let rightHeight = 0;
    items.forEach((item) => {
      const height = Math.max(100, columnWidth / item.aspectRatio);
      if (leftHeight <= rightHeight) {
        left.push({ source: item.source, height });
        leftHeight += height + gap;
      } else {
        right.push({ source: item.source, height });
        rightHeight += height + gap;
      }
    });
    return { left, right };
  }, [items, columnWidth]);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{ source: any; idx?: number } | null>(null);
  const [captionMap, setCaptionMap] = useState<{ [key: string]: string }>({});
  const [caption, setCaption] = useState('');
  const [listening, setListening] = useState(false);
  const captionInputRef = useRef<TextInput>(null);

  // Store listener reference to remove it when stopping
  const recognitionListener = useRef<any>(null);

  const getImageKey = (item: { source: any }, idx: number) => {
    // Use URI for picked images, index for static images
    if (item.source.uri) return item.source.uri;
    return `static-${idx}`;
  };

  const handleImagePress = (item: { source: any }, idx: number) => {
    setSelectedImage({ ...item, idx });
    const key = getImageKey(item, idx);
    setCaption(captionMap[key] || '');
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    if (selectedImage) {
      const key = getImageKey(selectedImage, selectedImage.idx ?? 0);
      setCaptionMap((prev) => ({ ...prev, [key]: caption }));
    }
    setModalVisible(false);
    setSelectedImage(null);
    setCaption('');
  };

  const toggleMic = async () => {
    try {
      const SR: any = await import('expo-speech-recognition').catch(() => null);
      if (!SR) return;

      const available = (await SR?.isAvailableAsync?.()) ?? false;
      if (!available) return;
      const perm = await SR?.requestPermissionsAsync?.();
      if (perm && perm.status !== 'granted') return;

      if (!listening) {
        setListening(true);
        await SR?.startAsync?.({
          interimResults: true,
          lang: 'en-US',
          onResult: (event: any) => {
            const text = event?.bestTranscription?.formattedString || event?.value?.[0] || event?.transcript || '';
            if (text) setCaption((prev) => (prev ? prev + ' ' + text : text));
          },
        });
      } else {
        await SR?.stopAsync?.();
        setListening(false);
      }
    } catch {
      setListening(false);
    }
  };

  const handlePickFromFiles = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.All,
        quality: 0.9,
        allowsMultipleSelection: true,
        selectionLimit: 0,
      });
      if (result.canceled) return;
      const assets = result.assets ?? [];
      const mapped = assets.map((asset) => {
        const width = asset.width ?? 1;
        const height = asset.height ?? 1;
        const aspectRatio = width / height || 1;
        return { source: { uri: asset.uri }, aspectRatio };
      });
      if (mapped.length) {
        setItems((prev) => [...mapped, ...prev]);
      }
    } catch {
      // no-op
    }
  };

  const handleOpenCamera = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        quality: 0.9,
      });
      if (result.canceled) return;
      const asset = result.assets && result.assets[0];
      if (!asset) return;
      const width = asset.width ?? 1;
      const height = asset.height ?? 1;
      const aspectRatio = width / height || 1;
      const item = { source: { uri: asset.uri }, aspectRatio };
      setItems((prev) => [item, ...prev]);
    } catch {
      // no-op
    }
  };

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <ThemedText type="title" style={[styles.headerTitle, { alignSelf: 'flex-start' }]}>Captureit</ThemedText>
        <ProfileButton />
      </View>

      <ScrollView contentContainerStyle={[styles.gridContent, { paddingHorizontal: horizontalPadding }]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.columnsRow, { columnGap: gap }]}>
          <View style={styles.column}>
            {columns.left.map((it, idx) => {
              const key = getImageKey(it, idx);
              return (
                <View key={`l-${idx}`} style={[styles.card, { width: columnWidth, height: it.height, marginBottom: gap }]}>
                  <Pressable onPress={() => handleImagePress(it, idx)}>
                    <Image source={it.source} style={styles.coverImage} />
                    {captionMap[key] ? (
                      <View style={styles.captionOverlay}>
                        <Text style={styles.captionText}>{captionMap[key]}</Text>
                      </View>
                    ) : null}
                  </Pressable>
                </View>
              );
            })}
          </View>
          <View style={styles.column}>
            {columns.right.map((it, idx) => {
              const key = getImageKey(it, idx + columns.left.length);
              return (
                <View key={`r-${idx}`} style={[styles.card, { width: columnWidth, height: it.height, marginBottom: gap }]}>
                  <Pressable onPress={() => handleImagePress(it, idx + columns.left.length)}>
                    <Image source={it.source} style={styles.coverImage} />
                    {captionMap[key] ? (
                      <View style={styles.captionOverlay}>
                        <Text style={styles.captionText}>{captionMap[key]}</Text>
                      </View>
                    ) : null}
                  </Pressable>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>

      {/* Image Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCloseModal}
      >
        <TouchableWithoutFeedback onPress={handleCloseModal}>
          <View style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.7)',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <View style={styles.modalImageContainer}>
              {/* Show the selected image */}
              {selectedImage && (
                <View style={styles.imageWrap}>
                  <Image
                    source={selectedImage.source}
                    style={styles.modalImage}
                    resizeMode="contain"
                  />
                  <Pressable style={styles.closeButton} onPress={handleCloseModal}>
                    <Text style={styles.closeButtonText}>✕</Text>
                  </Pressable>
                </View>
              )}
              <View style={styles.captionRow}>
                <TextInput
                  ref={captionInputRef}
                  style={styles.captionInput}
                  placeholder="Add a caption..."
                  placeholderTextColor="#888"
                  value={caption}
                  onChangeText={setCaption}
                  multiline
                />
                <Pressable
                  style={[styles.micButton, listening && { opacity: 1 }]}
                  onPress={toggleMic}
                >
                  <MicIcon />
                </Pressable>
                <Pressable style={styles.sendButton} onPress={handleCloseModal}>
                  <Text style={styles.sendButtonText}>Add</Text>
                </Pressable>
              </View>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      <Fab onPick={handlePickFromFiles} onCamera={handleOpenCamera} />
    </SafeAreaView>
  );
}

function ProfileButton() {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 1.15,
      useNativeDriver: true,
      friction: 5,
      tension: 200,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      friction: 6,
      tension: 200,
    }).start();
  };

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} style={styles.profileWrap}>
      <Animated.Image
        source={require('@/assets/images/icon.png')}
        style={[styles.profileAvatar, { transform: [{ scale }] }]}
      />
    </Pressable>
  );
}

function Fab({ onPick, onCamera }: { onPick: () => void; onCamera: () => void }) {
  const [open, setOpen] = useState(false);
  const anim = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    const toValue = open ? 0 : 1;
    Animated.timing(anim, {
      toValue,
      duration: 200,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start(() => setOpen(!open));
  };

  const rotate = anim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] });
  const menuOpacity = anim.interpolate({ inputRange: [0, 1], outputRange: [0, 1] });
  const menuScale = anim.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] });

  return (
    <View pointerEvents="box-none" style={styles.fabWrap}>
      <Animated.View
        pointerEvents={open ? 'auto' : 'none'}
        style={[styles.menu, { opacity: menuOpacity, transform: [{ scale: menuScale }] }]}
      >
        <Pressable style={styles.menuItem} onPress={onPick}>
          <Text style={styles.menuText}>📁 Local Storage</Text>
        </Pressable>
        <Pressable style={styles.menuItem} onPress={onCamera}>
          <Text style={styles.menuText}>📸 Camera</Text>
        </Pressable>
      </Animated.View>

      <Pressable style={styles.fab} onPress={toggle} android_ripple={{ color: '#ffffff22' }}>
        <Animated.Text style={[styles.fabIcon, { transform: [{ rotate }] }]}>+</Animated.Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 40,
    paddingBottom: 12,
    backgroundColor: 'rgba(17,17,17,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#fff',
    margin: 1,
  },
  headerSub: {
    color: '#9BA1A6',
    textAlign: 'center',
    marginTop: 4,
  },
  gridContent: {
    paddingBottom: 16,
  },
  columnsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  column: {
    flex: 1,
  },
  card: {
    backgroundColor: '#151718',
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#222',
    position: 'relative', // Needed for overlay
  },
  coverImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  fabWrap: {
    position: 'absolute',
    right: 16,
    bottom: 24,
    alignItems: 'flex-end',
  },
  menu: {
    backgroundColor: 'rgba(17,17,17,0.8)',
    borderRadius: 12,
    paddingVertical: 8,
    marginBottom: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#222',
    width: 200,
  },
  menuItem: {
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  menuText: {
    color: '#fff',
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.light.tint,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  fabIcon: {
    color: '#fff',
    fontSize: 32,
    lineHeight: 32,
    textAlign: 'center',
  },
  profileWrap: {
    position: 'absolute',
    right: 16,
    top: 36,
    borderRadius: 18,
    overflow: 'hidden',
  },
  profileAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  modalImageContainer: {
    position: 'relative',
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    height: 500,
    maxHeight: 500, 
  },
  modalImage: {
    width: '100%',
    maxHeight: 500,
    height: 400,
    borderRadius: 15,
    backgroundColor: '#222',
  },
  imageWrap: {
    width: '100%',
    position: 'relative',
  },
  captionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginTop: 16,
  },
  captionInput: {
    flex: 1,
    minHeight: 40,
    maxHeight: 80,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#222',
    color: '#fff',
    fontSize: 16,
    textAlignVertical: 'top',
  },
  micButton: {
    marginLeft: 8,
    backgroundColor: Colors.light.tint,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  micIcon: {
    width: 24,
    height: 24,
    tintColor: '#fff', // Remove if you want original colors
  },
  sendButton: {
    marginLeft: 8,
    backgroundColor: Colors.light.tint,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
  captionOverlay: {
    position: 'absolute',
    bottom: 6,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    maxWidth: '80%',
  },
  captionText: {
    color: '#fff',
    fontSize: 13,
    textAlign: 'right',
  },
  closeButton: {
    position: 'absolute',
    top: -15,
    right: -8,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 16,
    paddingHorizontal: 8,
    paddingVertical: 4,
    zIndex: 3,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 20,
  },
});

