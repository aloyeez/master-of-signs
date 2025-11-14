import React, { useState, useEffect } from 'react';
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonContent,
  IonIcon,
} from '@ionic/react';
import { arrowBackOutline } from 'ionicons/icons';
import { useHistory } from 'react-router-dom';
import {
  Box,
  VStack,
  HStack,
  Heading,
  Text,
  IconButton,
  Container,
  Flex,
  Badge,
} from '@chakra-ui/react';
import { Moon, Sun, ArrowRight, Trophy, Brain, CheckCircle, ListChecks, BookOpen } from 'lucide-react';
import { useColorMode } from '@chakra-ui/color-mode';
import { austrianRoadSigns } from '../../data/austrianSigns';
import { useTranslation } from '../../hooks/useTranslation';

const Austria: React.FC = () => {
  const history = useHistory();
  const { colorMode, toggleColorMode } = useColorMode();
  const { t } = useTranslation();

  // Real user progress data from localStorage
  const [signsLearned, setSignsLearned] = useState(0);
  const totalSigns = austrianRoadSigns.length;

  useEffect(() => {
    // Load learned signs count from localStorage
    const saved = localStorage.getItem('at-learned-signs');
    if (saved) {
      try {
        const learnedIds = JSON.parse(saved) as number[];
        setSignsLearned(learnedIds.length);
      } catch (e) {
        console.error('Failed to load learned signs:', e);
        setSignsLearned(0);
      }
    }
  }, []);

  // Calculate mastery level based on progress
  const getMasteryLevel = () => {
    const percentage = (signsLearned / totalSigns) * 100;
    if (percentage === 0) return 'Beginner';
    if (percentage < 25) return 'Novice';
    if (percentage < 50) return 'Learning';
    if (percentage < 75) return 'Intermediate';
    if (percentage < 100) return 'Advanced';
    return 'Master';
  };

  const userProgress = {
    signsLearned,
    totalSigns,
    quizzesTaken: 0, // TODO: implement quiz tracking
    averageScore: 0, // TODO: implement score tracking
    masteryLevel: getMasteryLevel(),
  };

  const menuOptions = [
    {
      id: 'list',
      titleKey: 'dashboard.browseAll',
      descriptionKey: 'dashboard.browseAllDesc',
      emoji: '📋',
      route: '/country/AT/signs-list',
      badge: `${userProgress.totalSigns} ${t('selectCountry.totalSigns')}`,
    },
    {
      id: 'learn',
      titleKey: 'dashboard.flashcards',
      descriptionKey: 'dashboard.flashcardsDesc',
      emoji: '📚',
      route: '/country/AT/learn',
      badge: `${userProgress.signsLearned}/${userProgress.totalSigns} ${t('dashboard.learned')}`,
    },
    {
      id: 'quiz',
      titleKey: 'dashboard.quiz',
      descriptionKey: 'dashboard.quizDesc',
      emoji: '🧠',
      route: '/country/AT/quiz',
      badge: t('dashboard.quizDesc'),
    },
    {
      id: 'true-false',
      titleKey: 'dashboard.trueFalse',
      descriptionKey: 'dashboard.trueFalseDesc',
      emoji: '✓',
      route: '/country/AT/true-false',
      badge: t('dashboard.trueFalseDesc'),
    },
    {
      id: 'exam-mode',
      titleKey: 'dashboard.examMode',
      descriptionKey: 'dashboard.examModeDesc',
      emoji: '🎓',
      route: '/country/AT/exam-mode',
      badge: t('dashboard.examModeDesc'),
      isLocked: userProgress.signsLearned < 10,
    },
  ];

  const handleOptionClick = (route: string, isLocked?: boolean) => {
    if (isLocked) {
      return; // Could show a toast/alert here
    }
    history.push(route);
  };

  return (
    <IonPage>
      <IonHeader className="ion-no-border">
        <IonToolbar
          style={{
            '--background': colorMode === 'light' ? '#ffffff' : '#2c1810',
            '--border-width': '0',
            '--padding-top': '12px',
            '--padding-bottom': '12px',
          }}
        >
          <Box
            px={4}
            py={3}
            bg={colorMode === 'light' ? 'white' : '#2c1810'}
          >
            <Flex justify="space-between" align="center">
              <HStack gap={3}>
                <IconButton
                  aria-label="Back"
                  variant="ghost"
                  size="lg"
                  onClick={() => history.goBack()}
                  borderRadius="full"
                  color={colorMode === 'light' ? '#5d4037' : '#bcaaa4'}
                  _hover={{
                    bg: colorMode === 'light' ? '#f5e6d3' : '#3e2723',
                    color: colorMode === 'light' ? '#d4a574' : '#d4a574',
                  }}
                >
                  <IonIcon icon={arrowBackOutline} style={{ fontSize: '24px' }} />
                </IconButton>
                <VStack align="start" gap={0}>
                  <Heading
                    size="lg"
                    color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}
                    fontWeight="bold"
                    letterSpacing="tight"
                  >
                    🇦🇹 {t('dashboard.austria')}
                  </Heading>
                  <Text fontSize="sm" color={colorMode === 'light' ? '#795548' : '#a1887f'}>
                    {t('dashboard.austriaSubtitle')}
                  </Text>
                </VStack>
              </HStack>

              <IconButton
                aria-label="Toggle color mode"
                variant="ghost"
                size="lg"
                onClick={toggleColorMode}
                borderRadius="full"
                color={colorMode === 'light' ? '#5d4037' : '#bcaaa4'}
                _hover={{
                  bg: colorMode === 'light' ? '#f5e6d3' : '#3e2723',
                  color: colorMode === 'light' ? '#d4a574' : '#d4a574',
                }}
              >
                {colorMode === 'light' ? <Moon size={22} /> : <Sun size={22} />}
              </IconButton>
            </Flex>
          </Box>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <Box
          minH="100vh"
          bg={colorMode === 'light' ? '#faf8f5' : '#1a0f0a'}
          py={8}
        >
          <Container maxW="container.md">
            <VStack gap={6} align="stretch">
              {/* Progress Card */}
              <Box
                p={6}
                borderRadius="xl"
                bg={colorMode === 'light' ? 'white' : '#2c1810'}
                borderWidth="1px"
                borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                shadow="sm"
              >
                <VStack gap={4} align="stretch">
                  <HStack justify="space-between" align="center">
                    <VStack align="start" gap={0}>
                      <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#a1887f'} textTransform="uppercase" fontWeight="semibold" letterSpacing="wide">
                        {t('dashboard.progress')}
                      </Text>
                      <Heading size="2xl" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                        {userProgress.signsLearned}<Text as="span" fontSize="lg" color={colorMode === 'light' ? '#795548' : '#a1887f'}>/{userProgress.totalSigns}</Text>
                      </Heading>
                    </VStack>
                    <Box>
                      <Badge
                        px={3}
                        py={1}
                        borderRadius="full"
                        fontSize="sm"
                        bg={colorMode === 'light' ? '#d4a574' : '#d4a574'}
                        color="white"
                        fontWeight="semibold"
                      >
                        {userProgress.masteryLevel}
                      </Badge>
                    </Box>
                  </HStack>

                  {/* Progress Bar */}
                  <Box>
                    <Box
                      h="8px"
                      borderRadius="full"
                      bg={colorMode === 'light' ? '#e8dcc8' : '#3e2723'}
                      overflow="hidden"
                    >
                      <Box
                        h="100%"
                        bg={colorMode === 'light' ? '#d4a574' : '#d4a574'}
                        borderRadius="full"
                        transition="width 0.5s ease"
                        w={`${(userProgress.signsLearned / userProgress.totalSigns) * 100}%`}
                      />
                    </Box>
                  </Box>

                  {/* Progress Details */}
                  <HStack gap={4} align="center" pt={2}>
                    <Trophy size={20} color={colorMode === 'light' ? '#d4a574' : '#d4a574'} />
                    <VStack align="start" gap={0} flex={1}>
                      <Text fontWeight="bold" fontSize="md" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                        {userProgress.signsLearned === 0 ? 'Start Your Journey!' : 'Keep Going!'}
                      </Text>
                      <Text fontSize="sm" color={colorMode === 'light' ? '#5d4037' : '#a1887f'}>
                        {userProgress.signsLearned === 0
                          ? `Start learning flashcards to track your progress. There are ${userProgress.totalSigns} signs waiting for you!`
                          : userProgress.signsLearned >= 10
                          ? `Amazing! You've learned ${userProgress.signsLearned} signs. Ready for the Quiz Mode!`
                          : `You've learned ${userProgress.signsLearned} signs. Just ${10 - userProgress.signsLearned} more to unlock the Quiz Mode!`
                        }
                      </Text>
                    </VStack>
                  </HStack>
                </VStack>
              </Box>

              {/* Learning Sessions Section */}
              <Box>
                <HStack mb={4} align="center" gap={2}>
                  <BookOpen size={20} color={colorMode === 'light' ? '#d4a574' : '#d4a574'} />
                  <Heading size="md" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                    {t('dashboard.learningSessions')}
                  </Heading>
                </HStack>

                <VStack gap={3} align="stretch">
                  {menuOptions.map((option) => (
                    <Box
                      key={option.id}
                      p={5}
                      borderRadius="xl"
                      bg={colorMode === 'light' ? 'white' : '#2c1810'}
                      borderWidth="1px"
                      borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                      opacity={option.isLocked ? 0.6 : 1}
                      cursor={option.isLocked ? 'not-allowed' : 'pointer'}
                      onClick={() => handleOptionClick(option.route, option.isLocked)}
                      _hover={!option.isLocked ? {
                        transform: 'translateY(-2px)',
                        shadow: 'lg',
                        borderColor: colorMode === 'light' ? '#d4a574' : '#d4a574',
                      } : {}}
                      transition="all 0.3s ease"
                      position="relative"
                    >
                      <HStack gap={4} align="center">
                        <Box
                          bg={colorMode === 'light' ? '#f5e6d3' : '#3e2723'}
                          w="48px"
                          h="48px"
                          borderRadius="xl"
                          display="flex"
                          alignItems="center"
                          justifyContent="center"
                          fontSize="2xl"
                          flexShrink={0}
                        >
                          {option.emoji}
                        </Box>
                        <VStack align="start" flex={1} gap={1}>
                          <Heading size="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                            {t(option.titleKey)} {option.isLocked && '🔒'}
                          </Heading>
                          <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            {t(option.descriptionKey)}
                          </Text>
                          {option.badge && (
                            <Badge
                              fontSize="xs"
                              px={2}
                              py={1}
                              borderRadius="md"
                              bg={colorMode === 'light' ? '#e8dcc8' : '#3e2723'}
                              color={colorMode === 'light' ? '#5d4037' : '#bcaaa4'}
                            >
                              {option.badge}
                            </Badge>
                          )}
                        </VStack>
                        {!option.isLocked && (
                          <Box color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                            <ArrowRight size={20} />
                          </Box>
                        )}
                      </HStack>
                    </Box>
                  ))}
                </VStack>
              </Box>
            </VStack>
          </Container>
        </Box>
      </IonContent>
    </IonPage>
  );
};

export default Austria;
