import React from 'react';
import {
  Box,
  VStack,
  Heading,
  Text,
  Button,
} from '@chakra-ui/react';
import { useColorMode } from '@chakra-ui/color-mode';
import { CheckCircle2, XCircle } from 'lucide-react';
import { useTranslation } from '../hooks/useTranslation';

interface ImportResultModalProps {
  isOpen: boolean;
  onClose: () => void;
  success: boolean;
  errorMessage?: string;
}

const ImportResultModal: React.FC<ImportResultModalProps> = ({
  isOpen,
  onClose,
  success,
  errorMessage,
}) => {
  const { colorMode } = useColorMode();
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <Box
      position="fixed"
      top={0}
      left={0}
      right={0}
      bottom={0}
      bg="rgba(0, 0, 0, 0.5)"
      display="flex"
      alignItems="center"
      justifyContent="center"
      zIndex={9999}
      onClick={onClose}
    >
      <Box
        onClick={(e) => e.stopPropagation()}
        maxW="400px"
        w="90%"
        borderRadius="2xl"
        bg={colorMode === 'light' ? 'white' : '#2c1810'}
        borderWidth="2px"
        borderColor={success ? '#16a34a' : '#dc2626'}
        p={8}
        boxShadow="2xl"
      >
        <VStack gap={6} align="center">
          {/* Icon */}
          <Box
            borderRadius="full"
            bg={success ? '#dcfce7' : '#fee2e2'}
            p={4}
          >
            {success ? (
              <CheckCircle2 size={64} color="#16a34a" />
            ) : (
              <XCircle size={64} color="#dc2626" />
            )}
          </Box>

          {/* Title */}
          <VStack gap={2} align="center">
            <Heading
              size="lg"
              color={colorMode === 'light' ? '#3e2723' : '#d7ccc8'}
              textAlign="center"
            >
              {success ? t('settings.sync.importSuccess') : t('settings.sync.importError')}
            </Heading>
            <Text
              fontSize="md"
              color={colorMode === 'light' ? '#795548' : '#8d6e63'}
              textAlign="center"
            >
              {success
                ? t('settings.sync.importSuccessDesc')
                : errorMessage || t('settings.sync.importErrorDesc')}
            </Text>
          </VStack>

          {/* Close Button */}
          <Button
            w="100%"
            size="lg"
            bg={success ? '#16a34a' : '#dc2626'}
            color="white"
            _hover={{ opacity: 0.9 }}
            onClick={onClose}
            borderRadius="xl"
            fontWeight="bold"
          >
            {success ? t('common.continue') : t('common.close')}
          </Button>
        </VStack>
      </Box>
    </Box>
  );
};

export default ImportResultModal;
