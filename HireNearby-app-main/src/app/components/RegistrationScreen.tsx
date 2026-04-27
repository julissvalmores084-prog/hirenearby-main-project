import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { UserType } from '../App';
import ThreeDBackground from './ThreeDBackground';
import LocationTracker from './LocationTracker';
import IDVerification from './IDVerification';

interface RegistrationScreenProps {
  userType: UserType;
  onRegister: (userData: any) => void;
  onBack: () => void;
}

interface VerificationErrorBoundaryProps {
  onError: () => void;
  children: React.ReactNode;
}

interface VerificationErrorBoundaryState {
  hasError: boolean;
}

class VerificationErrorBoundary extends React.Component<
  VerificationErrorBoundaryProps,
  VerificationErrorBoundaryState
> {
  state: VerificationErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): VerificationErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    console.error('ID verification render error:', error);
    this.props.onError();
  }

  render() {
    if (this.state.hasError) {
      return null;
    }
    return this.props.children;
  }
}

const serviceFields = [
  'Electrician',
  'Plumber',
  'Tutor',
  'Carpenter',
  'Painter',
  'Mechanic',
  'Cleaner',
  'Gardener',
  'Other',
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const strongPasswordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;

export default function RegistrationScreen({ userType, onRegister, onBack }: RegistrationScreenProps) {
  const [step, setStep] = useState<'basic' | 'location'>( 'basic');
  const [formData, setFormData] = useState({
    name: '',
    age: '',
    gender: '',
    contactNumber: '',
    address: '',
    field: '',
    otherField: '', // Add field for custom category
    email: '',
    password: '',
    hourlyRate: '',
    location: undefined as { latitude: number; longitude: number; address: string } | undefined,
    isVerified: false,
    verificationId: '',
    verificationIdType: '',
    verificationIdFront: '',
    verificationIdBack: '',
  });

  const [loading, setLoading] = useState(false);
  const [confirmPassword, setConfirmPassword] = useState('');
  const [formError, setFormError] = useState('');
  const [manualLocationAddress, setManualLocationAddress] = useState('');

  const validateForm = () => {
    if (!emailPattern.test(formData.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!strongPasswordPattern.test(formData.password)) {
      return 'Password must contain at least 8 characters, including uppercase, lowercase, and a number.';
    }
    if (formData.password !== confirmPassword) {
      return 'Password confirmation does not match.';
    }
    if (userType === 'worker' && !formData.location && !manualLocationAddress.trim()) {
      return 'Please set your GPS location or enter a manual location address.';
    }
    if (userType === 'worker' && !formData.field.trim()) {
      return 'Please select your skilled work type.';
    }
    const hourlyRateValue = Number(formData.hourlyRate);
    if (userType === 'worker' && (!Number.isFinite(hourlyRateValue) || hourlyRateValue <= 0)) {
      return 'Please enter a valid hourly rate greater than 0.';
    }
    return '';
  };

const handleCompleteRegistration = async () => {
    try {
      setLoading(true);
      setFormError('');
      const validationError = validateForm();
      if (validationError) {
        setFormError(validationError);
        return;
      }

      const userData = {
        name: formData.name,
        email: formData.email.trim(),
        password: formData.password.trim(),
        userType,
        age: formData.age,
        gender: formData.gender,
        contactNumber: formData.contactNumber,
address: formData.location?.address || formData.address || manualLocationAddress.trim() || 'San Francisco, Talibon, Bohol',
        field: formData.field === 'other' ? formData.otherField : formData.field,
        hourlyRate: Number(formData.hourlyRate),
        location: formData.location,
        isVerified: formData.isVerified,
        verificationId: formData.verificationId,
        verificationIdType: formData.verificationIdType,
        // Avoid sending heavy base64 images in signup payload (causes request failures).
        verificationIdFront: '',
        verificationIdBack: '',
      };

      await onRegister(userData);
    } catch (error: any) {
      console.error('Registration error:', error);
      setFormError(error?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleLocationUpdate = (location: { latitude: number; longitude: number; address: string }) => {
    setFormData(prev => ({ ...prev, location, address: location.address }));
    setManualLocationAddress('');
  };

  const handleUseManualAddress = () => {
    const trimmedAddress = manualLocationAddress.trim();
    if (!trimmedAddress) {
      setFormError('Please enter your location address before continuing.');
      return;
    }
    setFormData(prev => ({
      ...prev,
      address: trimmedAddress,
    }));
    setFormError('');
  };

const [verificationError, setVerificationError] = useState('');
  const [renderError, setRenderError] = useState(false);

  const handleVerificationComplete = (data: {
    idType: string;
    idNumber: string;
    idFront: string;
    idBack: string;
  }) => {
    setFormData(prev => ({
      ...prev,
      isVerified: true,
      verificationIdType: data.idType,
      verificationId: data.idNumber,
      verificationIdFront: data.idFront,
      verificationIdBack: data.idBack,
    }));
    setVerificationError('');
  };

  const handleVerificationError = (message: string) => {
    setVerificationError(message);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 relative">
      <ThreeDBackground />
      
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-6 py-4 flex items-center gap-4">
          <motion.button
            onClick={() => {
              if (step !== 'basic' && userType === 'worker') {
                if (step === 'location') setStep('basic');
              } else {
                onBack();
              }
            }}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full"
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <ArrowLeft className="w-6 h-6 dark:text-white" />
          </motion.button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold dark:text-white">
              {userType === 'worker' ? 'Skilled Worker Registration' : 'Client Registration'}
            </h1>
            {userType === 'worker' && (
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Step {step === 'basic' ? '1' : '2'} of 2
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="max-w-2xl mx-auto px-6 py-8 relative z-10">
        <motion.div
          className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <form onSubmit={(e) => {
              e.preventDefault();
              if (userType === 'worker') {
                if (step === 'basic') {
                  setStep('location');
                } else if (step === 'location') {
                  handleCompleteRegistration();
                }
              } else {
                handleCompleteRegistration();
              }
            }} className="space-y-6">
            {/* Basic Information */}
            {step === 'basic' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="name" className="dark:text-gray-200">Full Name *</Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={formData.name}
                    onChange={(e) => handleChange('name', e.target.value)}
                    required
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age" className="dark:text-gray-200">Age *</Label>
                    <Input
                      id="age"
                      type="number"
                      placeholder="Your age"
                      value={formData.age}
                      onChange={(e) => handleChange('age', e.target.value)}
                      required
                      className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="gender" className="dark:text-gray-200">Gender *</Label>
                    <select
                      id="gender"
                      value={formData.gender}
                      onChange={(e) => handleChange('gender', e.target.value)}
                      required
                      className="w-full p-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Select gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactNumber" className="dark:text-gray-200">Contact Number *</Label>
                  <Input
                    id="contactNumber"
                    type="tel"
                    placeholder="+63 XXX XXX XXXX"
                    value={formData.contactNumber}
                    onChange={(e) => handleChange('contactNumber', e.target.value)}
                    required
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>

                {userType === 'client' && (
                  <div className="space-y-2">
                    <Label htmlFor="address" className="dark:text-gray-200">Address *</Label>
                    <Input
                      id="address"
                      type="text"
                      placeholder="Your address"
                      value={formData.address}
                      onChange={(e) => handleChange('address', e.target.value)}
                      required
                      className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                    />
                  </div>
                )}

                {userType === 'worker' && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="field" className="dark:text-gray-200">Type of Skilled Work *</Label>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Select the service you provide</p>
                      <select
                        id="field"
                        value={formData.field}
                        onChange={(e) => handleChange('field', e.target.value)}
                        required
                        className="w-full p-2 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                      >
                        <option value="">Select your skilled work type</option>
                        {serviceFields.map((field) => (
                          <option key={field} value={field.toLowerCase()}>
                            {field}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Show custom field input when "Other" is selected */}
                    {formData.field === 'other' && (
                      <motion.div 
                        className="space-y-2"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        transition={{ duration: 0.3 }}
                      >
                        <Label htmlFor="otherField" className="dark:text-gray-200">Specify Your Field *</Label>
                        <Input
                          id="otherField"
                          type="text"
                          placeholder="e.g., Web Developer, Photographer, etc."
                          value={formData.otherField}
                          onChange={(e) => handleChange('otherField', e.target.value)}
                          required
                          className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                        />
                      </motion.div>
                    )}

                    <div className="space-y-2">
                      <Label htmlFor="hourlyRate" className="dark:text-gray-200">Hourly Rate (PHP) *</Label>
                      <Input
                        id="hourlyRate"
                        type="number"
                        placeholder="e.g., 350"
                        value={formData.hourlyRate}
                        onChange={(e) => handleChange('hourlyRate', e.target.value)}
                        required
                        className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                      />
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Set your hourly rate in Philippine Peso (₱)
                      </p>
                    </div>
                  </>
                )}

                <div className="space-y-2">
                  <Label htmlFor="email" className="dark:text-gray-200">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={formData.email}
                    onChange={(e) => handleChange('email', e.target.value)}
                    required
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="dark:text-gray-200">Password *</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={formData.password}
                    onChange={(e) => handleChange('password', e.target.value)}
                    required
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="dark:text-gray-200">Confirm Password *</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                </div>
              </>
            )}

            {/* Location Tracking */}
            {step === 'location' && userType === 'worker' && (
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-bold dark:text-white mb-2">Set Your Location</h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Help clients find you by enabling location tracking
                  </p>
                </div>
                <LocationTracker
                  onLocationUpdate={handleLocationUpdate}
                  currentLocation={formData.location}
                />
                <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900/40 space-y-3">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                    GPS not working? Enter your address manually
                  </p>
                  <Input
                    type="text"
                    placeholder="Barangay, City, Province"
                    value={manualLocationAddress}
                    onChange={(e) => setManualLocationAddress(e.target.value)}
                    className="dark:bg-gray-700 dark:text-white dark:border-gray-600"
                  />
                  <Button type="button" variant="outline" onClick={handleUseManualAddress}>
                    Use Manual Address
                  </Button>
                  {formData.address && !formData.location && (
                    <p className="text-xs text-emerald-600 dark:text-emerald-300">
                      Manual location saved: {formData.address}
                    </p>
                  )}
                </div>
              </div>
            )}


            {/* Submit Button for other steps */}
            {step !== 'verification' && (
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button type="submit" className="w-full h-12 text-lg">
                  {userType === 'worker' 
                    ? (step === 'basic' ? 'Next: Set Location' 
                      : 'Complete Registration')
                    : 'Register'}
                </Button>
              </motion.div>
            )}
            {formError && (
              <p className="text-sm text-red-600 dark:text-red-300">{formError}</p>
            )}
          </form>
        </motion.div>
      </div>
    </div>
  );
}