import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Check,
  X,
  Settings,
  ChevronDown,
  ChevronUp,
  ToggleRight,
  ToggleLeft,
} from 'lucide-react';
import { useCookieConsent } from '../../contexts/CookieConsentContext';

export const CookieBanner = () => {
  const { showBanner, acceptAll, rejectAll, saveCustomChoices } = useCookieConsent();
  const [showDetails, setShowDetails] = useState(false);

  // States for toggling individual categories
  const [preferences, setPreferences] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  const handleSaveCustom = () => {
    saveCustomChoices({ preferences, analytics, marketing });
  };

  return (
    <AnimatePresence>
      {showBanner && (
        <motion.div
          initial={{ y: 150, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 150, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-0 right-0 z-[9999] p-2 sm:p-3 flex justify-center items-end pointer-events-none"
        >
          <div className="bg-white border border-slate-200 shadow-xl rounded-xl w-full max-w-6xl max-h-[40dvh] overflow-y-auto p-2 sm:max-h-none sm:p-4 pointer-events-auto flex flex-col lg:flex-row lg:items-center gap-2 sm:gap-3">
            {/* Haut de la modale */}
            <div className="flex flex-col sm:flex-row gap-3 items-center min-w-0 flex-1">
              {/* Texte et Infos */}
              <div className="flex-1 flex gap-4">
                <div className="hidden sm:flex h-12 w-12 bg-blue-50 text-blue-600 rounded-full items-center justify-center flex-shrink-0">
                  <Shield size={24} />
                </div>
                <div className="flex flex-col">
                  <h3 className="text-sm sm:text-lg font-bold text-slate-800 flex items-center gap-2 mb-1">
                    <Shield size={16} className="sm:hidden text-blue-600" />
                    Respect de votre vie privée
                  </h3>
                  <p className="text-[11px] sm:text-sm text-slate-500 leading-snug sm:leading-relaxed">
                    Cookies essentiels au fonctionnement. Les autres sont facultatifs.
                    <a
                      href="/privacy"
                      className="text-blue-600 hover:underline ml-1 font-medium z-10 relative"
                    >
                      En savoir plus.
                    </a>
                  </p>
                </div>
              </div>

              {/* Boutons d'Action Principaux */}
              {!showDetails && (
                <div
                  className="grid sm:flex w-full lg:w-auto gap-1 sm:gap-2 flex-shrink-0 relative z-10"
                  style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}
                >
                  <button
                    onClick={() => setShowDetails(true)}
                    className="px-1.5 sm:px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium transition-colors flex items-center justify-center gap-1 sm:gap-2 text-[10px] sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                  >
                    <Settings size={16} />
                    Personnaliser
                  </button>
                  <button
                    onClick={rejectAll}
                    className="px-1.5 sm:px-3 py-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium transition-colors flex items-center justify-center gap-1 sm:gap-2 text-[10px] sm:text-sm focus:outline-none focus:ring-2 focus:ring-slate-400"
                  >
                    <X size={16} />
                    <span className="hidden sm:inline">Tout refuser</span>
                    <span className="sm:hidden">Refuser</span>
                  </button>
                  <button
                    onClick={acceptAll}
                    className="px-1.5 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm shadow-blue-200 transition-colors flex items-center justify-center gap-1 sm:gap-2 text-[10px] sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                  >
                    <Check size={16} />
                    <span className="hidden sm:inline">Tout Accepter</span>
                    <span className="sm:hidden">Accepter</span>
                  </button>
                </div>
              )}
            </div>

            {/* Section de personnalisation détaillée */}
            <AnimatePresence>
              {showDetails && (
                <motion.div
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: '1rem' }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  className="overflow-hidden border-t border-slate-100 flex flex-col gap-4"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                    {/* Catégorie Essentiel (Toujours Actif) */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 flex gap-4">
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-semibold text-slate-800 text-sm">Essentiels</h4>
                          <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                            Toujours actifs
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          Nécessaires pour la connexion, la sécurité et le bon fonctionnement de la
                          plateforme.
                        </p>
                      </div>
                    </div>

                    {/* Catégorie Préférences */}
                    <button
                      type="button"
                      aria-pressed={preferences}
                      className="bg-white rounded-lg p-3 border border-slate-200 flex gap-4 cursor-pointer hover:bg-slate-50 transition-colors text-left w-full"
                      onClick={() => setPreferences(!preferences)}
                    >
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-semibold text-slate-800 text-sm">Préférences</h4>
                          {preferences ? (
                            <ToggleRight size={24} className="text-blue-500" />
                          ) : (
                            <ToggleLeft size={24} className="text-slate-300" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          Mémorise vos choix visuels, vos agencements, ou la langue sélectionnée
                          d'une visite à l'autre.
                        </p>
                      </div>
                    </button>

                    {/* Catégorie Analytics */}
                    <button
                      type="button"
                      aria-pressed={analytics}
                      className="bg-white rounded-lg p-3 border border-slate-200 flex gap-4 cursor-pointer hover:bg-slate-50 transition-colors text-left w-full"
                      onClick={() => setAnalytics(!analytics)}
                    >
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-semibold text-slate-800 text-sm">Statistiques</h4>
                          {analytics ? (
                            <ToggleRight size={24} className="text-blue-500" />
                          ) : (
                            <ToggleLeft size={24} className="text-slate-300" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          Nous aide à comprendre l'usage du site pour l'améliorer, en comptant les
                          visites de manière anonymisée.
                        </p>
                      </div>
                    </button>

                    {/* Catégorie Marketing */}
                    <button
                      type="button"
                      aria-pressed={marketing}
                      className="bg-white rounded-lg p-3 border border-slate-200 flex gap-4 cursor-pointer hover:bg-slate-50 transition-colors text-left w-full"
                      onClick={() => setMarketing(!marketing)}
                    >
                      <div className="flex-1">
                        <div className="flex justify-between items-center mb-1">
                          <h4 className="font-semibold text-slate-800 text-sm">Marketing</h4>
                          {marketing ? (
                            <ToggleRight size={24} className="text-blue-500" />
                          ) : (
                            <ToggleLeft size={24} className="text-slate-300" />
                          )}
                        </div>
                        <p className="text-xs text-slate-500">
                          Cookies de ciblage utilisés par nos partenaires publicitaires.
                        </p>
                      </div>
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-end gap-3 mt-4 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => setShowDetails(false)}
                      className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium transition-colors items-center justify-center gap-2 text-sm"
                    >
                      Retour
                    </button>
                    <button
                      onClick={handleSaveCustom}
                      className="px-5 py-2.5 rounded-xl border border-blue-200 text-blue-600 hover:bg-blue-50 hover:text-blue-700 font-medium transition-colors items-center justify-center gap-2 text-sm"
                    >
                      Enregistrer ma sélection
                    </button>
                    <button
                      onClick={acceptAll}
                      className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm transition-all"
                    >
                      Tout Accepter
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
