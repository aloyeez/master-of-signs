import React, { useState } from 'react';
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
  Grid,
} from '@chakra-ui/react';
import { Moon, Sun, TrendingUp, Award, Target, Calendar, Flame, CheckCircle, XCircle, BarChart3 } from 'lucide-react';
import { useColorMode } from '@chakra-ui/color-mode';
import { useProgress } from '../hooks/useProgress';
import { useTranslation } from '../hooks/useTranslation';

const Statistics: React.FC = () => {
  const history = useHistory();
  const { colorMode, toggleColorMode } = useColorMode();
  const { progress, getOverallStatistics, getCountryStatistics } = useProgress();
  const { t } = useTranslation();

  const [selectedCountry, setSelectedCountry] = useState<'CZ' | 'AT' | 'ALL'>('ALL');

  const overallStats = getOverallStatistics();
  const czStats = getCountryStatistics('CZ');
  const atStats = getCountryStatistics('AT');

  const displayStats = selectedCountry === 'CZ' ? czStats : selectedCountry === 'AT' ? atStats : null;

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
            borderBottomWidth="1px"
            borderBottomColor={colorMode === 'light' ? '#d4a574' : '#8b6f47'}
          >
            <Flex justify="space-between" align="center">
              <HStack gap={3}>
                <IconButton
                  aria-label="Go back"
                  variant="ghost"
                  size="md"
                  onClick={() => history.goBack()}
                  borderRadius="full"
                  color={colorMode === 'light' ? '#5d4037' : '#bcaaa4'}
                  _hover={{
                    bg: colorMode === 'light' ? '#f5e6d3' : '#3e2723',
                    color: colorMode === 'light' ? '#d4a574' : '#d4a574',
                  }}
                >
                  <IonIcon icon={arrowBackOutline} style={{ fontSize: '22px' }} />
                </IconButton>
                <VStack align="start" gap={0}>
                  <Heading size="md" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'} fontWeight="bold" letterSpacing="tight">
                    Statistics
                  </Heading>
                  <Text fontSize="xs" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                    Track your learning progress
                  </Text>
                </VStack>
              </HStack>

              <IconButton
                aria-label="Toggle color mode"
                variant="ghost"
                size="md"
                onClick={toggleColorMode}
                borderRadius="full"
                color={colorMode === 'light' ? '#5d4037' : '#bcaaa4'}
                _hover={{
                  bg: colorMode === 'light' ? '#f5e6d3' : '#3e2723',
                  color: colorMode === 'light' ? '#d4a574' : '#d4a574',
                }}
              >
                {colorMode === 'light' ? <Moon size={20} /> : <Sun size={20} />}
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
              {/* Country Filter */}
              <HStack gap={2} justify="center">
                {['ALL', 'CZ', 'AT'].map((country) => (
                  <Box
                    key={country}
                    as="button"
                    px={4}
                    py={2}
                    borderRadius="lg"
                    bg={selectedCountry === country ? '#d4a574' : colorMode === 'light' ? 'white' : '#2c1810'}
                    color={selectedCountry === country ? 'white' : colorMode === 'light' ? '#5d4037' : '#bcaaa4'}
                    fontSize="sm"
                    fontWeight="semibold"
                    onClick={() => setSelectedCountry(country as 'CZ' | 'AT' | 'ALL')}
                    cursor="pointer"
                    transition="all 0.2s"
                    borderWidth="1px"
                    borderColor={selectedCountry === country ? '#d4a574' : colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    _hover={{
                      opacity: 0.8,
                    }}
                  >
                    {country === 'ALL' ? 'Overall' : country === 'CZ' ? 'Czechia' : 'Austria'}
                  </Box>
                ))}
              </HStack>

              {/* Overall Stats - Show only when ALL is selected */}
              {selectedCountry === 'ALL' && (
                <>
                  {/* Key Metrics */}
                  <Grid templateColumns={{ base: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }} gap={4}>
                    {/* Total Quizzes */}
                    <Box
                      p={4}
                      borderRadius="xl"
                      bg={colorMode === 'light' ? 'white' : '#2c1810'}
                      borderWidth="1px"
                      borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    >
                      <VStack gap={2}>
                        <Box color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                          <BarChart3 size={32} />
                        </Box>
                        <Text fontSize="2xl" fontWeight="bold" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                          {overallStats.totalQuizzes}
                        </Text>
                        <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'} textAlign="center">
                          Quizzes Taken
                        </Text>
                      </VStack>
                    </Box>

                    {/* Average Score */}
                    <Box
                      p={4}
                      borderRadius="xl"
                      bg={colorMode === 'light' ? 'white' : '#2c1810'}
                      borderWidth="1px"
                      borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    >
                      <VStack gap={2}>
                        <Box color={colorMode === 'light' ? '#16a34a' : '#22c55e'}>
                          <TrendingUp size={32} />
                        </Box>
                        <Text fontSize="2xl" fontWeight="bold" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                          {overallStats.averageScore}%
                        </Text>
                        <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'} textAlign="center">
                          Average Score
                        </Text>
                      </VStack>
                    </Box>

                    {/* Mastered Signs */}
                    <Box
                      p={4}
                      borderRadius="xl"
                      bg={colorMode === 'light' ? 'white' : '#2c1810'}
                      borderWidth="1px"
                      borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    >
                      <VStack gap={2}>
                        <Box color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                          <Award size={32} />
                        </Box>
                        <Text fontSize="2xl" fontWeight="bold" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                          {overallStats.masteredSigns}
                        </Text>
                        <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'} textAlign="center">
                          Mastered Signs
                        </Text>
                      </VStack>
                    </Box>

                    {/* Streak */}
                    <Box
                      p={4}
                      borderRadius="xl"
                      bg={colorMode === 'light' ? 'white' : '#2c1810'}
                      borderWidth="1px"
                      borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    >
                      <VStack gap={2}>
                        <Box color={colorMode === 'light' ? '#f59e0b' : '#fbbf24'}>
                          <Flame size={32} />
                        </Box>
                        <Text fontSize="2xl" fontWeight="bold" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                          {overallStats.streakDays}
                        </Text>
                        <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'} textAlign="center">
                          Day Streak
                        </Text>
                      </VStack>
                    </Box>
                  </Grid>

                  {/* Best & Weakest Category */}
                  {overallStats.bestCategory && (
                    <Grid templateColumns={{ base: '1fr', md: 'repeat(2, 1fr)' }} gap={4}>
                      <Box
                        p={6}
                        borderRadius="xl"
                        bg={colorMode === 'light' ? 'white' : '#2c1810'}
                        borderWidth="1px"
                        borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                      >
                        <VStack align="start" gap={3}>
                          <HStack gap={2}>
                            <Box color="#16a34a">
                              <CheckCircle size={24} />
                            </Box>
                            <Heading size="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                              Best Category
                            </Heading>
                          </HStack>
                          <Text fontSize="lg" fontWeight="bold" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                            {overallStats.bestCategory.category} ({overallStats.bestCategory.country})
                          </Text>
                          <Text fontSize="sm" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            {Math.round(overallStats.bestCategory.averageScore)}% average • {overallStats.bestCategory.totalAttempts} attempts
                          </Text>
                        </VStack>
                      </Box>

                      {overallStats.weakestCategory && (
                        <Box
                          p={6}
                          borderRadius="xl"
                          bg={colorMode === 'light' ? 'white' : '#2c1810'}
                          borderWidth="1px"
                          borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                        >
                          <VStack align="start" gap={3}>
                            <HStack gap={2}>
                              <Box color="#dc2626">
                                <Target size={24} />
                              </Box>
                              <Heading size="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                                Needs Practice
                              </Heading>
                            </HStack>
                            <Text fontSize="lg" fontWeight="bold" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                              {overallStats.weakestCategory.category} ({overallStats.weakestCategory.country})
                            </Text>
                            <Text fontSize="sm" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                              {Math.round(overallStats.weakestCategory.averageScore)}% average • {overallStats.weakestCategory.totalAttempts} attempts
                            </Text>
                          </VStack>
                        </Box>
                      )}
                    </Grid>
                  )}
                </>
              )}

              {/* Country-Specific Stats */}
              {displayStats && (
                <>
                  <Box
                    p={6}
                    borderRadius="xl"
                    bg={colorMode === 'light' ? '#f5e6d3' : '#3e2723'}
                    borderWidth="1px"
                    borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                  >
                    <VStack gap={4}>
                      <Heading size="md" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                        {selectedCountry === 'CZ' ? 'Czechia' : 'Austria'} Statistics
                      </Heading>
                      <Grid templateColumns="repeat(2, 1fr)" gap={4} w="100%">
                        <VStack>
                          <Text fontSize="3xl" fontWeight="bold" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                            {displayStats.totalQuizzes}
                          </Text>
                          <Text fontSize="sm" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            Total Quizzes
                          </Text>
                        </VStack>
                        <VStack>
                          <Text fontSize="3xl" fontWeight="bold" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                            {displayStats.averageScore}%
                          </Text>
                          <Text fontSize="sm" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            Average Score
                          </Text>
                        </VStack>
                        <VStack>
                          <Text fontSize="3xl" fontWeight="bold" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                            {displayStats.masteredSigns}
                          </Text>
                          <Text fontSize="sm" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            Mastered Signs
                          </Text>
                        </VStack>
                        <VStack>
                          <Text fontSize="3xl" fontWeight="bold" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                            {displayStats.totalStudiedSigns}
                          </Text>
                          <Text fontSize="sm" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            Total Studied
                          </Text>
                        </VStack>
                      </Grid>
                    </VStack>
                  </Box>

                  {/* Category Breakdown */}
                  {displayStats.categoryStats.length > 0 && (
                    <Box
                      p={6}
                      borderRadius="xl"
                      bg={colorMode === 'light' ? 'white' : '#2c1810'}
                      borderWidth="1px"
                      borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    >
                      <VStack align="stretch" gap={4}>
                        <Heading size="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                          Category Breakdown
                        </Heading>
                        {displayStats.categoryStats.map((cat) => (
                          <Box key={cat.category}>
                            <HStack justify="space-between" mb={2}>
                              <Text fontSize="sm" fontWeight="semibold" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                                {cat.category}
                              </Text>
                              <Badge
                                bg={colorMode === 'light' ? '#f5e6d3' : '#3e2723'}
                                color={colorMode === 'light' ? '#d4a574' : '#d4a574'}
                                fontSize="xs"
                                px={2}
                                py={1}
                                borderRadius="md"
                              >
                                {Math.round(cat.averageScore)}%
                              </Badge>
                            </HStack>
                            <Box
                              w="100%"
                              h="8px"
                              bg={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                              borderRadius="full"
                              overflow="hidden"
                            >
                              <Box
                                h="100%"
                                w={`${cat.averageScore}%`}
                                bg={cat.averageScore >= 80 ? '#16a34a' : cat.averageScore >= 60 ? '#f59e0b' : '#dc2626'}
                                transition="width 0.3s ease"
                              />
                            </Box>
                            <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'} mt={1}>
                              {cat.correctAnswers} correct • {cat.wrongAnswers} wrong • {cat.totalAttempts} attempts
                            </Text>
                          </Box>
                        ))}
                      </VStack>
                    </Box>
                  )}

                  {/* Recent Quizzes */}
                  {displayStats.recentQuizzes.length > 0 && (
                    <Box
                      p={6}
                      borderRadius="xl"
                      bg={colorMode === 'light' ? 'white' : '#2c1810'}
                      borderWidth="1px"
                      borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    >
                      <VStack align="stretch" gap={4}>
                        <Heading size="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                          Recent Quizzes
                        </Heading>
                        {displayStats.recentQuizzes.slice(0, 5).map((quiz) => (
                          <Box
                            key={quiz.id}
                            p={4}
                            borderRadius="lg"
                            bg={colorMode === 'light' ? '#faf8f5' : '#1a0f0a'}
                            borderWidth="1px"
                            borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                          >
                            <HStack justify="space-between" mb={2}>
                              <VStack align="start" gap={0}>
                                <Text fontSize="sm" fontWeight="semibold" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                                  {quiz.quizType === 'multiple-choice' ? 'Quiz' : quiz.quizType === 'true-false' ? 'True/False' : 'Flashcards'}
                                </Text>
                                <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                                  {quiz.category} • {new Date(quiz.date).toLocaleDateString()}
                                </Text>
                              </VStack>
                              <Badge
                                bg={quiz.score >= 80 ? '#16a34a' : quiz.score >= 60 ? '#f59e0b' : '#dc2626'}
                                color="white"
                                fontSize="md"
                                px={3}
                                py={1}
                                borderRadius="lg"
                              >
                                {quiz.score}%
                              </Badge>
                            </HStack>
                            <HStack gap={4} fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                              <Text>{quiz.correctAnswers}/{quiz.totalQuestions} correct</Text>
                              {quiz.timeSpent && <Text>• {Math.floor(quiz.timeSpent / 60)}:{(quiz.timeSpent % 60).toString().padStart(2, '0')} min</Text>}
                            </HStack>
                          </Box>
                        ))}
                      </VStack>
                    </Box>
                  )}
                </>
              )}

              {/* No Data Message */}
              {overallStats.totalQuizzes === 0 && (
                <Box
                  p={8}
                  borderRadius="xl"
                  bg={colorMode === 'light' ? 'white' : '#2c1810'}
                  borderWidth="1px"
                  borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                  textAlign="center"
                >
                  <VStack gap={4}>
                    <Box fontSize="5xl">📊</Box>
                    <Heading size="md" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                      No Statistics Yet
                    </Heading>
                    <Text color={colorMode === 'light' ? '#795548' : '#8d6e63'} fontSize="sm">
                      Start taking quizzes and practicing with flashcards to see your progress here!
                    </Text>
                  </VStack>
                </Box>
              )}
            </VStack>
          </Container>
        </Box>
      </IonContent>
    </IonPage>
  );
};

export default Statistics;
