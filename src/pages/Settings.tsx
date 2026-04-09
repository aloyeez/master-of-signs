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
  Input,
  Button,
  Textarea,
  Code,
  createToaster,
} from '@chakra-ui/react';
import { Moon, Sun, Globe, Bell, Volume2, Eye, Smartphone, Check, X, Languages, Download, Upload, Copy, Cloud, CloudOff } from 'lucide-react';
import { useColorMode } from '@chakra-ui/color-mode';
import { useTranslation } from '../hooks/useTranslation';
import { useProgress } from '../hooks/useProgress';
import type { Language } from '../contexts/LanguageContext';
import { isSyncAvailable, exportProgress, importProgress, applyImportedData, deletePINData } from '../services/syncService';

const toaster = createToaster({
  placement: 'top',
  duration: 3000,
});

const Settings: React.FC = () => {
  const history = useHistory();
  const { colorMode, toggleColorMode } = useColorMode();
  const { t, language, setLanguage } = useTranslation();
  const { resetProgress } = useProgress();

  // Settings state
  const [settings, setSettings] = useState({
    notifications: true,
    sound: true,
    autoPlayQuiz: false,
    showHints: true,
    offlineMode: false,
  });

  // Sync state
  const [showExport, setShowExport] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [exportPIN, setExportPIN] = useState('');
  const [importPIN, setImportPIN] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const syncAvailable = isSyncAvailable();

  const handleToggle = (key: string) => {
    setSettings(prev => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev]
    }));
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
  };

  const handleResetProgress = () => {
    if (confirm('Are you sure you want to reset all your progress? This action cannot be undone.')) {
      resetProgress();
      toaster.success({
        title: t('settings.resetSuccess'),
        description: t('settings.resetSuccessDesc'),
      });
      // Reload the page after a short delay to reflect changes
      setTimeout(() => window.location.reload(), 1000);
    }
  };

  const handleExportData = async () => {
    setIsExporting(true);
    setShowExport(false); // Reset
    setExportPIN(''); // Reset

    try {
      const result = await exportProgress();

      setExportPIN(result.pin);
      setShowExport(true);

      toaster.success({
        title: t('settings.sync.exportSuccess'),
        description: t('settings.sync.exportSuccessDesc'),
      });
    } catch (error) {
      toaster.error({
        title: t('settings.sync.exportFailed'),
        description: error instanceof Error ? error.message : t('settings.sync.exportFailedDesc'),
      });
    } finally {
      setIsExporting(false);
    }
  };

  const handleImportData = async () => {
    if (!importPIN || importPIN.length !== 6) {
      toaster.error({
        title: t('settings.sync.invalidPin'),
        description: t('settings.sync.invalidPinDesc'),
      });
      return;
    }

    setIsImporting(true);
    try {
      const syncData = await importProgress(importPIN);
      applyImportedData(syncData);

      // Delete PIN data from Firestore after successful import
      await deletePINData(importPIN);

      toaster.success({
        title: t('settings.sync.importSuccess'),
        description: t('settings.sync.importSuccessDesc'),
      });
      setImportPIN('');
      setShowImport(false);
      setTimeout(() => window.location.reload(), 1500);
    } catch (error) {
      toaster.error({
        title: t('settings.sync.importFailed'),
        description: error instanceof Error ? error.message : t('settings.sync.importFailedDesc'),
      });
    } finally {
      setIsImporting(false);
    }
  };

  const handleCopyPIN = () => {
    navigator.clipboard.writeText(exportPIN);
    toaster.success({
      title: t('settings.sync.copied'),
      description: t('settings.sync.copiedDesc'),
    });
  };

  const settingsGroups = [
    {
      title: t('settings.appearance'),
      icon: <Eye size={20} />,
      items: [
        {
          key: 'darkMode',
          label: t('settings.darkMode'),
          description: t('settings.darkModeDesc'),
          value: colorMode === 'dark',
          onChange: toggleColorMode,
          icon: colorMode === 'light' ? <Moon size={18} /> : <Sun size={18} />,
        },
        {
          key: 'language',
          label: t('settings.language'),
          description: t('settings.languageDesc'),
          isLanguageSelector: true,
          icon: <Languages size={18} />,
        },
      ],
    },
    {
      title: t('settings.learning'),
      icon: <Globe size={20} />,
      items: [
        {
          key: 'showHints',
          label: t('settings.showHints'),
          description: t('settings.showHintsDesc'),
          value: settings.showHints,
          onChange: () => handleToggle('showHints'),
        },
        {
          key: 'autoPlayQuiz',
          label: t('settings.autoPlayQuiz'),
          description: t('settings.autoPlayQuizDesc'),
          value: settings.autoPlayQuiz,
          onChange: () => handleToggle('autoPlayQuiz'),
        },
      ],
    },
    {
      title: t('settings.notifications'),
      icon: <Bell size={20} />,
      items: [
        {
          key: 'notifications',
          label: t('settings.pushNotifications'),
          description: t('settings.pushNotificationsDesc'),
          value: settings.notifications,
          onChange: () => handleToggle('notifications'),
        },
        {
          key: 'sound',
          label: t('settings.soundEffects'),
          description: t('settings.soundEffectsDesc'),
          value: settings.sound,
          onChange: () => handleToggle('sound'),
          icon: <Volume2 size={18} />,
        },
      ],
    },
    {
      title: t('settings.data'),
      icon: <Smartphone size={20} />,
      items: [
        {
          key: 'offlineMode',
          label: t('settings.offlineMode'),
          description: t('settings.offlineModeDesc'),
          value: settings.offlineMode,
          onChange: () => handleToggle('offlineMode'),
        },
      ],
    },
  ];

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
                    {t('settings.title')}
                  </Heading>
                  <Text fontSize="xs" color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                    {t('settings.subtitle')}
                  </Text>
                </VStack>
              </HStack>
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
              {settingsGroups.map((group) => (
                <Box key={group.title}>
                  <HStack gap={2} mb={3} px={2}>
                    <Box color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                      {group.icon}
                    </Box>
                    <Heading size="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                      {group.title}
                    </Heading>
                  </HStack>

                  <VStack gap={2} align="stretch">
                    {group.items.map((item: any) => (
                      <Box
                        key={item.key}
                        p={4}
                        borderRadius="xl"
                        bg={colorMode === 'light' ? 'white' : '#2c1810'}
                        borderWidth="1px"
                        borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                      >
                        {item.isLanguageSelector ? (
                          <VStack align="stretch" gap={3}>
                            <HStack gap={3}>
                              {item.icon && (
                                <Box color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                                  {item.icon}
                                </Box>
                              )}
                              <VStack align="start" gap={0} flex={1}>
                                <Text fontWeight="semibold" fontSize="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                                  {item.label}
                                </Text>
                                <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                                  {item.description}
                                </Text>
                              </VStack>
                            </HStack>
                            <HStack gap={2}>
                              {(['en', 'cs', 'sk'] as Language[]).map((lang) => (
                                <Box
                                  key={lang}
                                  as="button"
                                  flex={1}
                                  px={3}
                                  py={2}
                                  borderRadius="lg"
                                  bg={language === lang ? '#d4a574' : colorMode === 'light' ? '#f5e6d3' : '#3e2723'}
                                  color={language === lang ? 'white' : colorMode === 'light' ? '#5d4037' : '#bcaaa4'}
                                  fontSize="xs"
                                  fontWeight="semibold"
                                  onClick={() => handleLanguageChange(lang)}
                                  cursor="pointer"
                                  transition="all 0.2s"
                                  _hover={{
                                    opacity: 0.8,
                                  }}
                                >
                                  {t(`settings.languages.${lang}`)}
                                </Box>
                              ))}
                            </HStack>
                          </VStack>
                        ) : (
                          <HStack justify="space-between" align="start">
                            <HStack gap={3} flex={1}>
                              {item.icon && (
                                <Box color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                                  {item.icon}
                                </Box>
                              )}
                              <VStack align="start" gap={0} flex={1}>
                                <Text fontWeight="semibold" fontSize="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                                  {item.label}
                                </Text>
                                <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                                  {item.description}
                                </Text>
                              </VStack>
                            </HStack>
                            <Box
                              as="button"
                              w="52px"
                              h="28px"
                              borderRadius="full"
                              bg={item.value ? '#d4a574' : colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                              position="relative"
                              transition="all 0.3s"
                              onClick={item.onChange}
                              cursor="pointer"
                              _hover={{
                                opacity: 0.8,
                              }}
                            >
                              <Box
                                position="absolute"
                                top="2px"
                                left={item.value ? '26px' : '2px'}
                                w="24px"
                                h="24px"
                                borderRadius="full"
                                bg="white"
                                transition="all 0.3s"
                                display="flex"
                                alignItems="center"
                                justifyContent="center"
                              >
                                {item.value ? (
                                  <Check size={14} color="#d4a574" />
                                ) : (
                                  <X size={14} color="#795548" />
                                )}
                              </Box>
                            </Box>
                          </HStack>
                        )}
                      </Box>
                    ))}
                  </VStack>
                </Box>
              ))}

              {/* App Info */}
              <Box
                p={6}
                borderRadius="xl"
                bg={colorMode === 'light' ? '#f5e6d3' : '#3e2723'}
                borderWidth="1px"
                borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                textAlign="center"
              >
                <VStack gap={2}>
                  <Text fontSize="sm" fontWeight="semibold" color={colorMode === 'light' ? '#5d4037' : '#d7ccc8'}>
                    Road Signs Master
                  </Text>
                  <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#a1887f'}>
                    Version 1.0.0
                  </Text>
                  <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#a1887f'}>
                    © 2024 Road Signs Master. All rights reserved.
                  </Text>
                </VStack>
              </Box>

              {/* Cloud Sync Section */}
              <Box>
                <HStack gap={2} mb={3} px={2}>
                  <Box color={colorMode === 'light' ? '#d4a574' : '#d4a574'}>
                    {syncAvailable ? <Cloud size={20} /> : <CloudOff size={20} />}
                  </Box>
                  <Heading size="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                    {t('settings.sync.title')}
                  </Heading>
                </HStack>

                {!syncAvailable && (
                  <Box
                    p={4}
                    mb={3}
                    borderRadius="xl"
                    bg={colorMode === 'light' ? '#fff3e0' : '#3e2723'}
                    borderWidth="1px"
                    borderColor={colorMode === 'light' ? '#ffe0b2' : '#5d4037'}
                  >
                    <Text fontSize="xs" color={colorMode === 'light' ? '#e65100' : '#ffab91'}>
                      {t('settings.sync.firebaseNotConfigured')}
                    </Text>
                  </Box>
                )}

                <VStack gap={3} align="stretch">
                  {/* Export Progress */}
                  <Box
                    p={4}
                    borderRadius="xl"
                    bg={colorMode === 'light' ? 'white' : '#2c1810'}
                    borderWidth="1px"
                    borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    opacity={syncAvailable ? 1 : 0.5}
                  >
                    <VStack align="stretch" gap={3}>
                      <HStack justify="space-between">
                        <VStack align="start" gap={0} flex={1}>
                          <Text fontWeight="semibold" fontSize="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                            {t('settings.sync.export')}
                          </Text>
                          <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            {t('settings.sync.exportDesc')}
                          </Text>
                        </VStack>
                        <Button
                          size="sm"
                          onClick={handleExportData}
                          disabled={!syncAvailable || isExporting}
                          bg={colorMode === 'light' ? '#d4a574' : '#d4a574'}
                          color="white"
                          _hover={{ opacity: 0.8 }}
                        >
                          <HStack gap={1}>
                            <Upload size={16} />
                            <Text>{isExporting ? t('settings.sync.exporting') : t('settings.sync.exportButton')}</Text>
                          </HStack>
                        </Button>
                      </HStack>

                      {showExport && exportPIN && exportPIN.length === 6 && (
                        <Box
                          p={3}
                          borderRadius="lg"
                          bg={colorMode === 'light' ? '#f5e6d3' : '#3e2723'}
                          borderWidth="1px"
                          borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                        >
                          <VStack gap={2} align="stretch">
                            <Text fontSize="xs" fontWeight="semibold" color={colorMode === 'light' ? '#5d4037' : '#bcaaa4'}>
                              {t('settings.sync.yourPinCode')}
                            </Text>
                            <HStack justify="center" gap={2}>
                              {exportPIN.split('').map((digit, i) => (
                                <Box
                                  key={i}
                                  bg="white"
                                  borderWidth={2}
                                  borderColor="#d4a574"
                                  borderRadius="md"
                                  w="32px"
                                  h="40px"
                                  display="flex"
                                  alignItems="center"
                                  justifyContent="center"
                                  fontSize="xl"
                                  fontWeight="bold"
                                  color="#d4a574"
                                >
                                  {digit}
                                </Box>
                              ))}
                            </HStack>
                            <Button
                              size="sm"
                              onClick={handleCopyPIN}
                              bg={colorMode === 'light' ? '#d4a574' : '#d4a574'}
                              color="white"
                              _hover={{ opacity: 0.8 }}
                            >
                              <HStack gap={1}>
                                <Copy size={16} />
                                <Text>{t('settings.sync.copyButton')}</Text>
                              </HStack>
                            </Button>
                          </VStack>
                        </Box>
                      )}
                    </VStack>
                  </Box>

                  {/* Import Progress */}
                  <Box
                    p={4}
                    borderRadius="xl"
                    bg={colorMode === 'light' ? 'white' : '#2c1810'}
                    borderWidth="1px"
                    borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                    opacity={syncAvailable ? 1 : 0.5}
                  >
                    <VStack align="stretch" gap={3}>
                      <HStack justify="space-between">
                        <VStack align="start" gap={0} flex={1}>
                          <Text fontWeight="semibold" fontSize="sm" color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}>
                            {t('settings.sync.import')}
                          </Text>
                          <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'}>
                            {t('settings.sync.importDesc')}
                          </Text>
                        </VStack>
                        <Button
                          size="sm"
                          onClick={() => setShowImport(!showImport)}
                          disabled={!syncAvailable}
                          bg={colorMode === 'light' ? '#d4a574' : '#d4a574'}
                          color="white"
                          _hover={{ opacity: 0.8 }}
                        >
                          <HStack gap={1}>
                            <Download size={16} />
                            <Text>{showImport ? t('settings.sync.cancelButton') : t('settings.sync.importButton')}</Text>
                          </HStack>
                        </Button>
                      </HStack>

                      {showImport && (
                        <Box
                          p={3}
                          borderRadius="lg"
                          bg={colorMode === 'light' ? '#f5e6d3' : '#3e2723'}
                          borderWidth="1px"
                          borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                        >
                          <VStack gap={2} align="stretch">
                            <Text fontSize="xs" fontWeight="semibold" color={colorMode === 'light' ? '#5d4037' : '#bcaaa4'}>
                              {t('settings.sync.enterPinCode')}
                            </Text>
                            <Input
                              type="number"
                              value={importPIN}
                              onChange={(e) => setImportPIN(e.target.value)}
                              placeholder={t('settings.sync.pinPlaceholder')}
                              maxLength={6}
                              size="sm"
                              bg={colorMode === 'light' ? 'white' : '#2c1810'}
                              borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                              color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}
                              _focus={{
                                borderColor: '#d4a574',
                              }}
                            />
                            <Button
                              size="sm"
                              onClick={handleImportData}
                              disabled={!importPIN || importPIN.length !== 6 || isImporting}
                              bg={colorMode === 'light' ? '#d4a574' : '#d4a574'}
                              color="white"
                              _hover={{ opacity: 0.8 }}
                            >
                              {isImporting ? t('settings.sync.importing') : t('settings.sync.importButton')}
                            </Button>
                          </VStack>
                        </Box>
                      )}
                    </VStack>
                  </Box>
                </VStack>
              </Box>

              {/* Reset Button */}
              <Box
                as="button"
                p={4}
                borderRadius="xl"
                bg={colorMode === 'light' ? 'white' : '#2c1810'}
                borderWidth="1px"
                borderColor={colorMode === 'light' ? '#e8dcc8' : '#5d4037'}
                textAlign="center"
                cursor="pointer"
                onClick={handleResetProgress}
                _hover={{
                  bg: colorMode === 'light' ? '#fef5e7' : '#3e2723',
                }}
                transition="all 0.2s"
              >
                <Text fontSize="sm" color="red.500" fontWeight="semibold">
                  {t('settings.resetProgress')}
                </Text>
                <Text fontSize="xs" color={colorMode === 'light' ? '#795548' : '#8d6e63'} mt={1}>
                  {t('settings.resetProgressDesc')}
                </Text>
              </Box>
            </VStack>
          </Container>
        </Box>
      </IonContent>
    </IonPage>
  );
};

export default Settings;