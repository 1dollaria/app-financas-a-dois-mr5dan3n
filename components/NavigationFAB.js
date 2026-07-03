import { useState, useRef, useEffect } from 'react';
import { Pressable, Animated } from 'react-native';
import { Box } from '@/components/ui/box';
import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Text } from '@/components/ui/text';
import { Feather } from '@expo/vector-icons';

export default function NavigationFAB({ tabs, activeTab, onTabChange }) {
  const [expanded, setExpanded] = useState(false);
  const animatedValues = useRef(tabs.map(() => new Animated.Value(0))).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (expanded) {
      Animated.parallel([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.stagger(
          40,
          animatedValues.map((anim) =>
            Animated.spring(anim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 8,
            })
          )
        ),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
...animatedValues.map((anim) =>
          Animated.timing(anim, {
            toValue: 0,
            duration: 150,
            useNativeDriver: true,
          })
        ),
      ]).start();
    }
  }, [expanded]);

  const toggleExpanded = () => {
    setExpanded(!expanded);
  };

  const handleTabPress = (tabId) => {
    onTabChange(tabId);
    setExpanded(false);
  };

  const rotation = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });

  return (
    <Box className="absolute bottom-6 right-5" style={{ zIndex: 1000, alignItems: 'flex-end' }}>
      {expanded && (
        <VStack space="sm" className="mb-3" style={{ alignItems: 'flex-end' }}>
          {tabs.map((tab, index) => {
            const scale = animatedValues[index].interpolate({
              inputRange: [0, 1],
              outputRange: [0.3, 1],
            });
            const translateY = animatedValues[index].interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            });

            return (
              <Animated.View
                key={tab.id}
                style={{
                  opacity: animatedValues[index],
                  transform: [{ scale }, { translateY }],
                }}
              >
                <Pressable onPress={() => handleTabPress(tab.id)} hitSlop={8}>
                  <HStack
                    space="sm"
                    className={`items-center px-4 py-3 rounded-full shadow-soft-1 ${
                      activeTab === tab.id
? 'bg-brand border border-brand'
                        : 'bg-background-0 border border-outline-200'
                    }`}
                  >
                    <Feather
                      name={tab.icon}
                      size={20}
                      color={activeTab === tab.id? '#0a0a0a' : '#525252'}
                    />
                    <Text
                      className={`font-medium ${
                        activeTab === tab.id? 'text-typography-950' : 'text-typography-700'
                      }`}
                    >
                      {tab.label}
                    </Text>
                  </HStack>
                </Pressable>
              </Animated.View>
            );
          })}
        </VStack>
      )}

      <Pressable onPress={toggleExpanded} hitSlop={8}>
        <Animated.View
          style={{
            transform: [{ rotate: rotation }],
          }}
        >
          <Box className="w-14 h-14 rounded-full bg-brand border border-brand shadow-soft-1 items-center justify-center">
            <Feather name="plus" size={24} color="#0a0a0a" />
          </Box>
        </Animated.View>
      </Pressable>
    </Box>
  );
}
