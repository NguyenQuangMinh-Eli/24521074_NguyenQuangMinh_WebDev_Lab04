import { createContext, useCallback, useContext, useMemo, useState } from 'react';

const AppealFormContext = createContext(null);

export function evaluateAppealErrors(values) {
  const errors = {};

  if (!values.matchId || values.matchId.trim().length < 4) {
    errors.matchId = 'Match ID must be at least 4 characters.';
  }

  if (!values.appealReason || values.appealReason.trim().length < 20) {
    errors.appealReason = 'Appeal reason must be at least 20 characters.';
  }

  if (!values.evidenceUrl || !/^https:\/\/.+/i.test(values.evidenceUrl.trim())) {
    errors.evidenceUrl = 'Provide a valid HTTPS evidence URL.';
  }

  if (!values.confirmAccuracy) {
    errors.confirmAccuracy = 'You must confirm evidence accuracy before submitting.';
  }

  return errors;
}

export function AppealFormProvider({ playerID, children }) {
  const [values, setValues] = useState({
    playerID,
    matchId: '',
    appealReason: '',
    evidenceUrl: '',
    confirmAccuracy: false,
  });
  const [submittedData, setSubmittedData] = useState(null);

  // Synchronous validation derived in render pass (ZERO useEffect waterfall)
  const errors = useMemo(() => evaluateAppealErrors(values), [values]);
  const isValid = Object.keys(errors).length === 0;

  const updateField = useCallback((name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    setSubmittedData(null);
  }, []);

  const handleSubmit = useCallback(
    (event) => {
      event.preventDefault();
      if (!isValid) return;
      setSubmittedData({
        ...values,
        playerID,
        submittedAt: new Date().toISOString(),
      });
    },
    [isValid, playerID, values]
  );

  const contextValue = useMemo(
    () => ({
      values: { ...values, playerID },
      errors,
      isValid,
      submittedData,
      updateField,
      handleSubmit,
    }),
    [errors, handleSubmit, isValid, playerID, submittedData, updateField, values]
  );

  return (
    <AppealFormContext.Provider value={contextValue}>
      {children}
    </AppealFormContext.Provider>
  );
}

export function useAppealForm() {
  const ctx = useContext(AppealFormContext);
  if (!ctx) {
    throw new Error('useAppealForm must be used within an AppealFormProvider');
  }
  return ctx;
}
