import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Camera, CheckCircle2, AlertCircle, IdCard, FileCheck } from 'lucide-react';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Input } from './ui/input';
import { api } from '../api/client';

interface IDVerificationProps {
  onVerificationComplete: (data: {
    idType: string;
    idNumber: string;
    idFront: string;
    idBack: string;
  }) => void;
  onVerificationError?: (message: string) => void;
  currentData?: {
    idType?: string;
    idNumber?: string;
    idFront?: string;
    idBack?: string;
  };
}

const philippineIDTypes = [
  'Philippine Passport',
  'National ID (PhilSys)',
  'Driver\'s License',
  'SSS ID',
  'UMID',
  'Voter\'s ID',
  'PRC ID',
  'Postal ID',
  'PhilHealth ID',
  'TIN ID',
  'Barangay ID',
  'Postal-cum-Delivery ID',
  'School ID (for students)',
  'Company ID',
];

const idNumberGuides: Record<string, { placeholder: string; sample: string; regex: RegExp; hint: string }> = {
  'Philippine Passport': {
    placeholder: 'e.g., P1234567A',
    sample: 'P1234567A',
    regex: /^[A-Za-z][A-Za-z0-9]{7,8}$/,
    hint: 'Passport numbers are usually 8-9 alphanumeric characters.',
  },
  'National ID (PhilSys)': {
    placeholder: 'e.g., 1234-5678901-2',
    sample: '1234-5678901-2',
    regex: /^\d{4}-?\d{7}-?\d$/,
    hint: 'Use your 12-digit PhilSys number format.',
  },
  "Driver's License": {
    placeholder: 'e.g., N01-23-456789',
    sample: 'N01-23-456789',
    regex: /^[A-Za-z0-9-]{8,20}$/,
    hint: 'Use your printed LTO license number.',
  },
  'TIN ID': {
    placeholder: 'e.g., 123-456-789-000',
    sample: '123-456-789-000',
    regex: /^\d{3}-?\d{3}-?\d{3}-?\d{3}$/,
    hint: 'TIN is commonly shown as 12 digits.',
  },
  'SSS ID': {
    placeholder: 'e.g., 12-3456789-0',
    sample: '12-3456789-0',
    regex: /^\d{2}-?\d{7}-?\d$/,
    hint: 'SSS is commonly in 10-digit format.',
  },
};

export default function IDVerification({ onVerificationComplete, onVerificationError, currentData }: IDVerificationProps) {
  const [idType, setIdType] = useState(currentData?.idType || '');
  const [idNumber, setIdNumber] = useState(currentData?.idNumber || '');
  const [idFront, setIdFront] = useState(currentData?.idFront || '');
  const [idBack, setIdBack] = useState(currentData?.idBack || '');
  const [idFrontFile, setIdFrontFile] = useState<File | null>(null);
  const [idBackFile, setIdBackFile] = useState<File | null>(null);
  const [selfieImage, setSelfieImage] = useState('');
  const [selfieFile, setSelfieFile] = useState<File | null>(null);
  const [livenessMode, setLivenessMode] = useState<'camera-capture' | 'upload'>('upload');
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState<'idle' | 'verifying' | 'success' | 'error'>('idle');
  const [verificationError, setVerificationError] = useState('');
  
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);
  const selfieInputRef = useRef<HTMLInputElement>(null);

  const isImageFile = (file: File) => ['image/jpeg', 'image/png'].includes(file.type);
  const currentGuide = idNumberGuides[idType];

  const readImageDimensions = (file: File): Promise<{ width: number; height: number }> =>
    new Promise((resolve, reject) => {
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        URL.revokeObjectURL(objectUrl);
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('Unable to read image dimensions.'));
      };
      img.src = objectUrl;
    });

  const validateIDPhoto = async (file: File, side: 'front' | 'back' | 'selfie') => {
    if (!isImageFile(file)) return 'Upload must be JPG or PNG.';
    if (file.size > 5 * 1024 * 1024) return 'Image must be below 5MB.';
    if (file.size < 80 * 1024) return 'ID photo is too small. Please upload a clearer photo.';

    const suspiciousNamePattern = /(screenshot|screen[-_ ]?shot|edited|fake|sample|test|copy)/i;
    if (suspiciousNamePattern.test(file.name)) {
      if (side === 'selfie') {
        return 'Please upload a real live selfie photo, not a screenshot or edited image.';
      }
      return `Please upload the actual ${side} photo of your ID, not a screenshot or edited file.`;
    }

    const { width, height } = await readImageDimensions(file);
    if (width < 640 || height < 400) {
      return 'Image resolution is too low. Use a clearer and larger ID photo.';
    }
    const ratio = width / height;
    if (ratio < 1.2 || ratio > 2.2) {
      return 'ID photo framing looks invalid. Capture the whole card area clearly.';
    }

    return '';
  };

  const handleImageUpload = async (type: 'front' | 'back' | 'selfie', file: File) => {
    const photoError = await validateIDPhoto(file, type);
    if (photoError) {
      setVerificationStatus('error');
      setVerificationError(photoError);
      onVerificationError?.(photoError);
      return;
    }

    if (!isImageFile(file)) {
      const message = 'Upload must be JPG or PNG.';
      setVerificationStatus('error');
      setVerificationError(message);
      onVerificationError?.(message);
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      const message = 'Image must be below 5MB.';
      setVerificationStatus('error');
      setVerificationError(message);
      onVerificationError?.(message);
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      if (type === 'front') {
        setIdFront(reader.result as string);
        setIdFrontFile(file);
      } else if (type === 'back') {
        setIdBack(reader.result as string);
        setIdBackFile(file);
      } else {
        setSelfieImage(reader.result as string);
        setSelfieFile(file);
      }
      if (verificationStatus === 'error') {
        setVerificationStatus('idle');
        setVerificationError('');
      }
    };
    reader.readAsDataURL(file);
  };

const validateIDNumber = (type: string, number: string): { valid: boolean; message?: string } => {
    if (!number.trim()) return { valid: false, message: 'ID number is required.' };
    const raw = number.trim();
    const clean = raw.replace(/[\s-]/g, '');
    const guide = idNumberGuides[type];
    if (guide) {
      if (!guide.regex.test(raw)) {
        return { valid: false, message: `Invalid format for ${type}. ${guide.hint}` };
      }
      return { valid: true };
    }
    if (clean.length < 6 || clean.length > 20) {
      return { valid: false, message: 'Enter a valid ID number format (6-20 chars).' };
    }
    if (!/^[a-zA-Z0-9]+$/.test(clean)) {
      return { valid: false, message: 'ID number must be letters and numbers only.' };
    }
    return { valid: true };
  };

  const handleVerify = () => {
    setVerificationError('');
    setVerificationStatus('verifying');
    setIsVerifying(true);

    if (!idType || !idFront || !idBack || !selfieImage) {
      const msg = 'Please complete ID type, front/back ID photos, and a live selfie.';
      setVerificationStatus('error');
      setVerificationError(msg);
      setIsVerifying(false);
      onVerificationError?.(msg);
      return;
    }
    const idValidation = validateIDNumber(idType, idNumber);
    if (!idValidation.valid) {
      const msg = idValidation.message || 'Invalid ID number.';
      setVerificationStatus('error');
      setVerificationError(msg);
      setIsVerifying(false);
      onVerificationError?.(msg);
      return;
    }
    if (idFront === idBack) {
      const msg = 'Front and back photos cannot be the same image.';
      setVerificationStatus('error');
      setVerificationError(msg);
      setIsVerifying(false);
      onVerificationError?.(msg);
      return;
    }
    if (idFront === selfieImage || idBack === selfieImage) {
      const msg = 'Selfie must be a separate live photo, not the same as your ID image.';
      setVerificationStatus('error');
      setVerificationError(msg);
      setIsVerifying(false);
      onVerificationError?.(msg);
      return;
    }

    api.verifyIdentity({
      idType,
      idNumber,
      idFront,
      idBack,
      selfieImage,
      livenessMode,
      livenessConfirmedAt: new Date().toISOString(),
    })
      .then((result) => {
        if (!result.verified) {
          const msg = result.reason || 'ID verification failed. Please upload a valid original ID.';
          setVerificationStatus('error');
          setVerificationError(msg);
          onVerificationError?.(msg);
          return;
        }
        setVerificationStatus('success');
        onVerificationComplete({
          idType,
          idNumber,
          idFront,
          idBack,
        });
      })
      .catch((error: any) => {
        const msg = error?.message || 'Unable to verify ID right now. Please try again.';
        setVerificationStatus('error');
        setVerificationError(msg);
        onVerificationError?.(msg);
      })
      .finally(() => {
        setIsVerifying(false);
      });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        className="text-center pb-4 border-b dark:border-gray-700"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex justify-center mb-3">
          <motion.div
            className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-4"
            whileHover={{ scale: 1.1, rotate: 360 }}
            transition={{ duration: 0.6 }}
          >
            <IdCard className="w-8 h-8 text-blue-600 dark:text-blue-400" />
          </motion.div>
        </div>
        <h3 className="text-2xl font-bold dark:text-white mb-2">ID Verification</h3>
        <p className="text-gray-600 dark:text-gray-400">
          Verify your identity with a valid Philippine ID
        </p>
      </motion.div>

      {/* Live Selfie Upload */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        <Label className="dark:text-gray-200">Live Selfie *</Label>
        <motion.div
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            selfieImage
              ? 'border-green-500 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-800'
          }`}
          onClick={() => selfieInputRef.current?.click()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {selfieImage ? (
            <div className="space-y-3">
              <motion.img
                src={selfieImage}
                alt="Live Selfie"
                className="w-full h-48 object-contain rounded-lg"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              />
              <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">Selfie uploaded</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-center">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-4">
                  <Camera className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white mb-1">
                  Capture Live Selfie
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Use front camera and keep your full face visible
                </p>
              </div>
            </div>
          )}
          <input
            ref={selfieInputRef}
            type="file"
            accept="image/jpeg, image/png"
            capture="user"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                setLivenessMode((e.currentTarget.capture || '').toString() ? 'camera-capture' : 'upload');
                handleImageUpload('selfie', file);
              }
            }}
          />
        </motion.div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          This selfie is compared with your ID front photo before verification is approved.
        </p>
      </motion.div>

      {/* ID Type Selection */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.1 }}
      >
        <Label htmlFor="idType" className="dark:text-gray-200">
          ID Type *
        </Label>
        <select
          id="idType"
          value={idType}
          onChange={(e) => {
            setIdType(e.target.value);
            if (!idNumber.trim()) {
              const guide = idNumberGuides[e.target.value];
              if (guide) setIdNumber(guide.sample);
            }
            if (verificationStatus === 'error') setVerificationStatus('idle');
          }}
          className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 dark:border-gray-600 dark:bg-slate-700 dark:text-white"
        >
          <option value="" disabled>
            Select ID type
          </option>
          {philippineIDTypes.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        {!idType && verificationStatus === 'error' && (
          <p className="text-xs text-red-600 dark:text-red-300 mt-1">Please choose an ID type.</p>
        )}
      </motion.div>

      {/* ID Number */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Label htmlFor="idNumber" className="dark:text-gray-200">
          ID Number *
        </Label>
        <Input
          id="idNumber"
          value={idNumber}
          onChange={(e) => setIdNumber(e.target.value)}
          placeholder={currentGuide?.placeholder || 'Enter your ID number'}
          className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
        />
        <p className="text-xs text-gray-500 dark:text-gray-400">
          {currentGuide?.hint || 'Use the exact ID number shown on your selected ID type.'}
        </p>
      </motion.div>

      {/* ID Front Upload */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Label className="dark:text-gray-200">ID Front Photo *</Label>
        <motion.div
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            idFront
              ? 'border-green-500 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-800'
          }`}
          onClick={() => frontInputRef.current?.click()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {idFront ? (
            <div className="space-y-3">
              <motion.img
                src={idFront}
                alt="ID Front"
                className="w-full h-48 object-contain rounded-lg"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              />
              <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">Front uploaded</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-center">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-4">
                  <Camera className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white mb-1">
                  Upload ID Front
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Click to select or drag and drop
                </p>
              </div>
            </div>
          )}
          <input
            ref={frontInputRef}
            type="file"
            accept="image/jpeg, image/png"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageUpload('front', file);
            }}
          />
        </motion.div>
      </motion.div>

      {/* ID Back Upload */}
      <motion.div
        className="space-y-2"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <Label className="dark:text-gray-200">ID Back Photo *</Label>
        <motion.div
          className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
            idBack
              ? 'border-green-500 dark:border-green-600 bg-green-50 dark:bg-green-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-500 bg-gray-50 dark:bg-gray-800'
          }`}
          onClick={() => backInputRef.current?.click()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {idBack ? (
            <div className="space-y-3">
              <motion.img
                src={idBack}
                alt="ID Back"
                className="w-full h-48 object-contain rounded-lg"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
              />
              <div className="flex items-center justify-center gap-2 text-green-600 dark:text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="font-semibold">Back uploaded</span>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex justify-center">
                <div className="bg-blue-100 dark:bg-blue-900/30 rounded-full p-4">
                  <Upload className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-white mb-1">
                  Upload ID Back
                </p>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  Click to select or drag and drop
                </p>
              </div>
            </div>
          )}
          <input
            ref={backInputRef}
            type="file"
            accept="image/jpeg, image/png"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImageUpload('back', file);
            }}
          />
        </motion.div>
      </motion.div>

      {/* Verification Status */}
      <AnimatePresence>
        {verificationStatus !== 'idle' && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className={`p-4 rounded-xl border ${
              verificationStatus === 'success'
                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                : verificationStatus === 'error'
                ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
            }`}
          >
            {verificationStatus === 'error' && verificationError && (
              <p className="text-sm text-red-700 dark:text-red-300 mb-2">{verificationError}</p>
            )}
            <div className="flex items-center gap-3">
              {verificationStatus === 'verifying' && (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    <FileCheck className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                  </motion.div>
                  <div>
                    <p className="font-semibold text-blue-900 dark:text-blue-300">
                      Verifying your ID...
                    </p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      Please wait while we verify your identity
                    </p>
                  </div>
                </>
              )}
              {verificationStatus === 'success' && (
                <>
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 200 }}
                  >
                    <CheckCircle2 className="w-6 h-6 text-green-600 dark:text-green-400" />
                  </motion.div>
                  <div>
                    <p className="font-semibold text-green-900 dark:text-green-300">
                      Verification Successful!
                    </p>
                    <p className="text-sm text-green-600 dark:text-green-400">
                      Your identity has been verified
                    </p>
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Verify Button */}
      <motion.div
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Button
          onClick={handleVerify}
          disabled={isVerifying}
          className="w-full h-12 text-lg"
        >
          {isVerifying ? (
            <span className="flex items-center gap-2">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
              >
                <FileCheck className="w-5 h-5" />
              </motion.div>
              Verifying...
            </span>
          ) : (
            <span className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Verify Identity
            </span>
          )}
        </Button>
      </motion.div>

      {/* Info Note */}
      <motion.div
        className="flex gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="text-sm text-amber-800 dark:text-amber-300">
          <p className="font-semibold mb-1">Important:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>Ensure your ID is clearly visible and not blurred</li>
            <li>All details must be readable</li>
            <li>ID must be valid and not expired</li>
          </ul>
        </div>
      </motion.div>
    </div>
  );
}
