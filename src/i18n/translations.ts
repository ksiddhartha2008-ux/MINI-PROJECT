export type AppLanguage = 'en' | 'hi' | 'te';

export const LANGUAGE_LABELS: Record<AppLanguage, { code: string; native: string; name: string }> = {
  en: { code: 'EN', native: 'English', name: 'English' },
  hi: { code: 'हि', native: 'हिन्दी', name: 'Hindi' },
  te: { code: 'తె', native: 'తెలుగు', name: 'Telugu' },
};

export interface TranslationDictionary {
  brandSubtitle: string;
  nav: {
    overview: string;
    live: string;
    trends: string;
    alerts: string;
    settings: string;
  };
  tabTitles: {
    overview: string;
    live: string;
    trends: string;
    alerts: string;
    settings: string;
  };
  sidebar: {
    monitoredScanners: string;
    sessionAccess: string;
    readOnlyPreview: string;
    language: string;
    closeNav: string;
    openNav: string;
  };
  topbar: {
    activeScanner: string;
    wsLive: string;
    wsReconnecting: string;
    wsPreview: string;
    signIn: string;
    signInShort: string;
    signingIn: string;
    lightMode: string;
    darkMode: string;
  };
  severity: {
    healthy: string;
    early_degradation: string;
    early_compact: string;
    moderate: string;
    critical: string;
  };
  faultModes: {
    epoxies_delamination: string;
    turn_to_turn_short: string;
    coolant_cavitation: string;
    lorentz_fatigue: string;
    residual_drift: string;
    healthy: string;
  };
  guidance: {
    title: string;
    healthy: string;
    early_degradation: string;
    moderate: string;
    critical: string;
  };
  overview: {
    modelLabel: string;
    inspectLive: string;
    healthIndexTitle: string;
    activeMode: string;
    residualTitle: string;
    stageBoundsPrefix: string;
    critPrefix: string;
    peakAccelTitle: string;
    acousticLabel: string;
    coolantAlertsTitle: string;
    unacknowledgedSingular: string;
    unacknowledgedPlural: string;
    trajectoryTitle: string;
    trajectorySubtitle: string;
    fullHistory: string;
    recentEventsTitle: string;
    openAlertCenter: string;
    noAlertsMessage: string;
    fleetSummaryTitle: string;
    colSeverity: string;
    colFault: string;
    colAxis: string;
    colResidual: string;
    colSummary: string;
    colStatus: string;
    statusAck: string;
    statusOpen: string;
  };
  schematic: {
    title: string;
    activePrefix: string;
    bore: string;
    xSaddle: string;
    ySaddle: string;
    zSolenoid: string;
    fbgStrain: string;
    coolantDelta: string;
  };
  live: {
    liveDspSuffix: string;
    latentPrefix: string;
    tcnReconBtn: string;
    axisSuffix: string;
    pause: string;
    resume: string;
    waveformTitle: string;
    waveformSubtitle: string;
    pointResidualLabel: string;
    fftTitle: string;
    fftSubtitle: string;
    rmsAxesLabel: string;
    fbgStrainLabel: string;
    acousticLabel: string;
    scorerBadgeProxy: string;
    scorerBadgeOnnx: string;
    faultSimTitle: string;
    engineerUnlocked: string;
    requiresEngineer: string;
    degradationSignature: string;
    targetAxis: string;
    faultIntensity: string;
    applyFault: string;
    applying: string;
    resetHealthy: string;
    signInInjectError: string;
    restoredBaseline: string;
    activeSimPrefix: string;
    benchmarkTitle: string;
    benchmarkSubtitle: string;
    refBenchmarkLabel: string;
    customSamplesLabel: string;
    customSamplesPlaceholder: string;
    loadSampleBtn: string;
    analyzeWindowBtn: string;
    analyzing: string;
    residualOut: string;
    hiOut: string;
    signInAnalyzeError: string;
    minSamplesError: string;
    faultOptions: {
      healthy: string;
      epoxies_delamination: string;
      turn_to_turn_short: string;
      coolant_cavitation: string;
      lorentz_fatigue: string;
      residual_drift: string;
    };
    axisOptions: {
      X: string;
      Y: string;
      Z: string;
      MULTI: string;
    };
    presets: {
      nominal_epi: string;
      nasa_ims_bearing: string;
      unsw_rtf_stage2: string;
      hust_delamination: string;
    };
  };
  trends: {
    titlePrefix: string;
    subtitle: string;
    saveSnapshot: string;
    saving: string;
    exportCsv: string;
    healthCurveTitle: string;
    healthCurveSubtitle: string;
    residualCompareTitle: string;
    snapshotsTitle: string;
    emptySignedIn: string;
    emptySignedOut: string;
    signInSnapshotError: string;
    snapshotSaved: string;
    colRecordedAt: string;
    colHealthIndex: string;
    colResidual: string;
    colRms: string;
    colFbg: string;
    colCoolant: string;
  };
  alerts: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    filterLabel: string;
    exportCsv: string;
    filters: {
      all: string;
      open: string;
      critical: string;
      moderate: string;
      early_degradation: string;
      acknowledged: string;
    };
    emptyFiltered: string;
    residualLabel: string;
    hiLabel: string;
    resolutionNote: string;
    acknowledged: string;
    acknowledgeBtn: string;
    cancelBtn: string;
    notePlaceholder: string;
    noteAriaLabel: string;
    confirmAck: string;
    saving: string;
    signInAckError: string;
    viewerNotice: string;
  };
  settings: {
    title: string;
    subtitle: string;
    thresholdsTitle: string;
    earlyLabel: string;
    moderateLabel: string;
    criticalLabel: string;
    lambdaLabel: string;
    windowLabel: string;
    saveThresholds: string;
    saving: string;
    savedSuccess: string;
    signInCalibrateError: string;
    rbacTitle: string;
    yourRolePrefix: string;
    rbacRestrictedInfo: string;
    rbacMatrixInfo: string;
    noUsersLoaded: string;
    selfRoleDisabledTitle: string;
    selfDemoteError: string;
    roleUpdatedMsg: string;
    roles: {
      viewer: string;
      engineer: string;
      admin: string;
    };
    auditTitle: string;
    auditSearchPlaceholder: string;
    colTime: string;
    colActor: string;
    colAction: string;
    colTarget: string;
    colSummary: string;
    noAuditLogs: string;
  };
  common: {
    dismiss: string;
  };
}

export const TRANSLATIONS: Record<AppLanguage, TranslationDictionary> = {
  en: {
    brandSubtitle: 'MRI Gradient Diagnostics',
    nav: {
      overview: 'Overview',
      live: 'Live Monitoring',
      trends: 'Historical Trends',
      alerts: 'Alert Center',
      settings: 'Calibration & Audit',
    },
    tabTitles: {
      overview: 'System Overview',
      live: 'Live Telemetry & Diagnostics',
      trends: 'Historical Degradation Trends',
      alerts: 'Alert Triage Center',
      settings: 'Calibration & Governance',
    },
    sidebar: {
      monitoredScanners: 'Monitored Scanners',
      sessionAccess: 'Session Access',
      readOnlyPreview: 'Read-Only Preview',
      language: 'Language',
      closeNav: 'Close navigation menu',
      openNav: 'Open navigation menu',
    },
    topbar: {
      activeScanner: 'Active MRI Scanner',
      wsLive: 'Live WebSocket · 20 kHz',
      wsReconnecting: 'Reconnecting stream…',
      wsPreview: 'Preview · Sign in for live WS',
      signIn: 'Sign in with Google',
      signInShort: 'Sign in',
      signingIn: 'Signing in…',
      lightMode: 'Switch to light theme',
      darkMode: 'Switch to dark theme',
    },
    severity: {
      healthy: 'Healthy',
      early_degradation: 'Early Degradation',
      early_compact: 'Early',
      moderate: 'Moderate',
      critical: 'Critical',
    },
    faultModes: {
      epoxies_delamination: 'Epoxy Delamination',
      turn_to_turn_short: 'Turn-to-Turn Short',
      coolant_cavitation: 'Coolant Cavitation',
      lorentz_fatigue: 'Lorentz Fatigue',
      residual_drift: 'Residual Drift',
      healthy: 'Nominal Baseline',
    },
    guidance: {
      title: 'Clinical Guidance',
      healthy: 'Gradient coil vibration matches the learned healthy baseline. Continue routine clinical scanning.',
      early_degradation: 'Subtle TCN-AE residual drift detected. Schedule preventive acoustic/coolant check at next maintenance window.',
      moderate: 'Sustained structural or harmonic anomaly. Limit high-slew EPI sequences and assign a clinical engineer inspection.',
      critical: 'Severe coil degradation risk. Pause non-urgent high-gradient imaging and verify coil mount and cooling immediately.',
    },
    overview: {
      modelLabel: 'Model',
      inspectLive: 'Inspect Live Waveforms',
      healthIndexTitle: 'Health Index (EWMA)',
      activeMode: 'Active mode',
      residualTitle: 'TCN-AE Reconstruction Residual',
      stageBoundsPrefix: 'Stage 1 ≥',
      critPrefix: 'Crit ≥',
      peakAccelTitle: 'Peak Tri-Axial Acceleration',
      acousticLabel: 'Acoustic',
      coolantAlertsTitle: 'Coolant ΔT & Open Alerts',
      unacknowledgedSingular: 'unacknowledged alert',
      unacknowledgedPlural: 'unacknowledged alerts',
      trajectoryTitle: '24-Hour Health Index Trajectory',
      trajectorySubtitle: 'EWMA-smoothed coil integrity index against Stage 1 and Critical EVT limits',
      fullHistory: 'Full history',
      recentEventsTitle: 'Recent Degradation Events',
      openAlertCenter: 'Open Alert Center',
      noAlertsMessage: 'No degradation alerts recorded for this coil. Operating within nominal Lorentz manifold.',
      fleetSummaryTitle: 'Fleet Status Summary',
      colSeverity: 'Severity',
      colFault: 'Fault Signature',
      colAxis: 'Axis',
      colResidual: 'Residual',
      colSummary: 'Summary',
      colStatus: 'Status',
      statusAck: 'Acknowledged',
      statusOpen: 'Open',
    },
    schematic: {
      title: 'Gradient Coil Lorentz Axis Coupling',
      activePrefix: 'Active',
      bore: 'Bore',
      xSaddle: 'X-Axis Saddle',
      ySaddle: 'Y-Axis Saddle',
      zSolenoid: 'Z-Axis Solenoid',
      fbgStrain: 'FBG Optical Strain',
      coolantDelta: 'Manifold Coolant ΔT',
    },
    live: {
      liveDspSuffix: 'Live DSP',
      latentPrefix: 'Latent d²',
      tcnReconBtn: 'TCN-AE x̂',
      axisSuffix: '-Axis',
      pause: 'Pause',
      resume: 'Resume',
      waveformTitle: 'Tri-Axial Acceleration & TCN-AE Reconstruction',
      waveformSubtitle: 'Time-domain vibration (m/s²) overlaid with dilated causal autoencoder baseline',
      pointResidualLabel: 'Point-Wise Reconstruction Residual ||x_t − x̂_t||²',
      fftTitle: 'Hann-Windowed Power Spectral Density (0–10 kHz)',
      fftSubtitle: 'Tracks 600/1200 Hz EPI harmonics vs. 4.2 kHz delamination and 6.9 kHz cavitation bands',
      rmsAxesLabel: 'RMS X / Y / Z',
      fbgStrainLabel: 'FBG Strain',
      acousticLabel: 'Acoustic Emission',
      scorerBadgeProxy: 'Analytical TCN-AE Proxy',
      scorerBadgeOnnx: 'ONNX Runtime TCN-AE',
      faultSimTitle: 'Fault Injection Simulator',
      engineerUnlocked: 'Engineer / Admin unlocked',
      requiresEngineer: 'Requires Engineer or Admin sign-in',
      degradationSignature: 'Degradation Signature',
      targetAxis: 'Target Coil Axis',
      faultIntensity: 'Fault Severity Intensity',
      applyFault: 'Apply Fault State',
      applying: 'Applying…',
      resetHealthy: 'Reset to Healthy',
      signInInjectError: 'Sign in with an Engineer or Admin account to inject fault states.',
      restoredBaseline: 'Restored nominal healthy gradient baseline.',
      activeSimPrefix: 'Active simulation',
      benchmarkTitle: 'TCN-AE Window Benchmark Analyzer',
      benchmarkSubtitle: 'Stateless server DSP check',
      refBenchmarkLabel: 'Reference Vibration Benchmark',
      customSamplesLabel: 'Optional Custom Samples (comma-separated, min 64 points)',
      customSamplesPlaceholder: 'Leave blank to evaluate selected reference benchmark window…',
      loadSampleBtn: 'Load 128-pt Sample',
      analyzeWindowBtn: 'Analyze Signal Window',
      analyzing: 'Analyzing…',
      residualOut: 'Residual',
      hiOut: 'HI',
      signInAnalyzeError: 'Sign in with Google to run authenticated server signal analysis.',
      minSamplesError: 'Provide at least 64 comma-separated numeric vibration samples.',
      faultOptions: {
        healthy: 'Nominal Healthy Baseline',
        epoxies_delamination: 'Epoxy Resin Delamination (4.2 kHz)',
        turn_to_turn_short: 'Turn-to-Turn Short (2.4 / 4.8 kHz)',
        coolant_cavitation: 'Coolant Manifold Cavitation (6.9 kHz)',
        lorentz_fatigue: 'Lorentz Force Fatigue Drift',
        residual_drift: 'Broadband Residual Drift',
      },
      axisOptions: {
        X: 'X-Axis Saddle Coil',
        Y: 'Y-Axis Saddle Coil',
        Z: 'Z-Axis Solenoid Coil',
        MULTI: 'Multi-Axis Coupled',
      },
      presets: {
        nominal_epi: 'Nominal 3.0T EPI Sequence (Healthy Baseline)',
        nasa_ims_bearing: 'NASA IMS 20 kHz Degradation Window',
        unsw_rtf_stage2: 'UNSW Run-to-Failure Stage 2 Harmonic',
        hust_delamination: 'HUST Structural Delamination Impulse',
      },
    },
    trends: {
      titlePrefix: 'Longitudinal Degradation Analysis',
      subtitle: 'Run-to-failure Health Index progression, RMS vibration drift, and saved engineering snapshots',
      saveSnapshot: 'Save Snapshot',
      saving: 'Saving…',
      exportCsv: 'Export CSV',
      healthCurveTitle: 'Health Index Curve',
      healthCurveSubtitle: 'Normalized coil health index (1.00 = nominal healthy manifold)',
      residualCompareTitle: 'EWMA Residual vs. RMS Acceleration',
      snapshotsTitle: 'Persisted Firestore Diagnostic Snapshots',
      emptySignedIn: 'No manual snapshots captured yet for this coil. Click "Save Snapshot" to store the current live reading.',
      emptySignedOut: 'Sign in with Google to view and persist historical diagnostic snapshots for this scanner.',
      signInSnapshotError: 'Sign in with an Engineer or Admin account to persist snapshots.',
      snapshotSaved: 'Saved live diagnostic snapshot to Firestore.',
      colRecordedAt: 'Recorded At',
      colHealthIndex: 'Health Index',
      colResidual: 'Residual',
      colRms: 'RMS X / Y / Z',
      colFbg: 'FBG Strain',
      colCoolant: 'Coolant ΔT',
    },
    alerts: {
      title: 'Alert Triage Center',
      subtitle: 'Clinical engineering review and auditable acknowledgement of gradient coil anomalies',
      searchPlaceholder: 'Search scanner, fault mode, or notes…',
      filterLabel: 'Filter alerts',
      exportCsv: 'Export Alerts CSV',
      filters: {
        all: 'All',
        open: 'Unacknowledged',
        critical: 'Critical',
        moderate: 'Moderate',
        early_degradation: 'Early',
        acknowledged: 'Resolved',
      },
      emptyFiltered: 'No alerts match the selected filter criteria.',
      residualLabel: 'Residual',
      hiLabel: 'HI',
      resolutionNote: 'Resolution note',
      acknowledged: 'Acknowledged',
      acknowledgeBtn: 'Acknowledge',
      cancelBtn: 'Cancel',
      notePlaceholder: 'Enter engineering inspection note or corrective action taken…',
      noteAriaLabel: 'Engineering inspection note',
      confirmAck: 'Confirm Acknowledge',
      saving: 'Saving…',
      signInAckError: 'Sign in with an Engineer or Admin account to acknowledge alerts.',
      viewerNotice: 'Read-only view: Engineer or Admin role is required to acknowledge clinical alerts.',
    },
    settings: {
      title: 'Calibration Thresholds & Audit Governance',
      subtitle: 'Configure TCN-AE progressive severity bounds, manage RBAC permissions, and review immutable audit logs',
      thresholdsTitle: 'Severity Thresholds',
      earlyLabel: 'Stage 1 Early (95th)',
      moderateLabel: 'Stage 2 Moderate (99th)',
      criticalLabel: 'Stage 3 Critical (EVT)',
      lambdaLabel: 'EWMA Smoothing λ (0.05 – 0.50)',
      windowLabel: 'TCN-AE Window Size',
      saveThresholds: 'Save & Sync Thresholds',
      saving: 'Saving…',
      savedSuccess: 'Calibrated thresholds persisted to Firestore and synced to live DSP engine.',
      signInCalibrateError: 'Sign in with an Engineer or Admin account to save threshold changes.',
      rbacTitle: 'Role-Based Access Control (RBAC)',
      yourRolePrefix: 'Your role',
      rbacRestrictedInfo: 'Team role assignment is restricted to verified Admin accounts.',
      rbacMatrixInfo: 'Viewers inspect telemetry; Engineers acknowledge alerts, inject faults, and calibrate coil thresholds; Admins govern permissions.',
      noUsersLoaded: 'No registered user profiles loaded yet.',
      selfRoleDisabledTitle: 'Cannot modify your own Admin role',
      selfDemoteError: 'Administrators cannot modify or demote their own role.',
      roleUpdatedMsg: 'Stamped custom claim & updated user role.',
      roles: {
        viewer: 'Viewer',
        engineer: 'Engineer',
        admin: 'Admin',
      },
      auditTitle: 'Engineering & Security Audit Trail',
      auditSearchPlaceholder: 'Filter audit entries…',
      colTime: 'Timestamp',
      colActor: 'Actor',
      colAction: 'Action',
      colTarget: 'Target',
      colSummary: 'Summary',
      noAuditLogs: 'No matching audit entries found.',
    },
    common: {
      dismiss: 'Dismiss',
    },
  },
  hi: {
    brandSubtitle: 'MRI ग्रेडिएंट डायग्नोस्टिक्स',
    nav: {
      overview: 'ओवरव्यू',
      live: 'लाइव मॉनिटरिंग',
      trends: 'ऐतिहासिक रुझान',
      alerts: 'अलर्ट केंद्र',
      settings: 'कैलिब्रेशन और ऑडिट',
    },
    tabTitles: {
      overview: 'सिस्टम ओवरव्यू',
      live: 'लाइव टेलीमेट्री और डायग्नोस्टिक्स',
      trends: 'ऐतिहासिक क्षरण रुझान',
      alerts: 'अलर्ट ट्राइएज केंद्र',
      settings: 'कैलिब्रेशन और गवर्नेंस',
    },
    sidebar: {
      monitoredScanners: 'निगरानी किए गए स्कैनर',
      sessionAccess: 'सत्र पहुंच',
      readOnlyPreview: 'केवल-पढ़ने योग्य पूर्वावलोकन',
      language: 'भाषा',
      closeNav: 'नेविगेशन मेनू बंद करें',
      openNav: 'नेविगेशन मेनू खोलें',
    },
    topbar: {
      activeScanner: 'सक्रिय MRI स्कैनर',
      wsLive: 'लाइव WebSocket · 20 kHz',
      wsReconnecting: 'स्ट्रीम पुनः जुड़ रही है…',
      wsPreview: 'पूर्वावलोकन · लाइव WS के लिए साइन इन करें',
      signIn: 'Google से साइन इन करें',
      signInShort: 'साइन इन',
      signingIn: 'साइन इन हो रहा है…',
      lightMode: 'लाइट थीम पर स्विच करें',
      darkMode: 'डार्क थीम पर स्विच करें',
    },
    severity: {
      healthy: 'स्वस्थ',
      early_degradation: 'प्रारंभिक क्षरण',
      early_compact: 'प्रारंभिक',
      moderate: 'मध्यम',
      critical: 'गंभीर',
    },
    faultModes: {
      epoxies_delamination: 'एपॉक्सी डेलैमिनेशन',
      turn_to_turn_short: 'टर्न-टू-टर्न शॉर्ट',
      coolant_cavitation: 'कूलेंट कैविटेशन',
      lorentz_fatigue: 'लोरेंत्ज़ थकान',
      residual_drift: 'अवशिष्ट बहाव',
      healthy: 'सामान्य बेसलाइन',
    },
    guidance: {
      title: 'क्लिनिकल मार्गदर्शन',
      healthy: 'ग्रेडिएंट कॉइल कंपन सामान्य बेसलाइन के अनुरूप है। नियमित स्कैनिंग जारी रखें।',
      early_degradation: 'हल्का TCN-AE अवशिष्ट बहाव मिला है। अगले रखरखाव सत्र में ध्वनिक और कूलेंट जांच निर्धारित करें।',
      moderate: 'निरंतर संरचनात्मक या हार्मोनिक विसंगति। उच्च-स्लू EPI अनुक्रम सीमित करें और इंजीनियर निरीक्षण सौंपें।',
      critical: 'गंभीर कॉइल क्षरण जोखिम। गैर-आपातकालीन उच्च-ग्रेडिएंट स्कैन रोकें और कूलिंग व माउंट की तुरंत जांच करें।',
    },
    overview: {
      modelLabel: 'मॉडल',
      inspectLive: 'लाइव वेवफॉर्म देखें',
      healthIndexTitle: 'हेल्थ इंडेक्स (EWMA)',
      activeMode: 'सक्रिय मोड',
      residualTitle: 'TCN-AE पुनर्निर्माण अवशेष',
      stageBoundsPrefix: 'चरण 1 ≥',
      critPrefix: 'गंभीर ≥',
      peakAccelTitle: 'शीर्ष त्रि-अक्षीय त्वरण',
      acousticLabel: 'ध्वनिक',
      coolantAlertsTitle: 'कूलेंट ΔT और खुले अलर्ट',
      unacknowledgedSingular: 'अस्वीकृत अलर्ट',
      unacknowledgedPlural: 'अस्वीकृत अलर्ट',
      trajectoryTitle: '24-घंटे हेल्थ इंडेक्स प्रक्षेपवक्र',
      trajectorySubtitle: 'चरण 1 और गंभीर EVT सीमाओं के विरुद्ध EWMA-स्मूथ कॉइल अखंडता सूचकांक',
      fullHistory: 'पूरा इतिहास',
      recentEventsTitle: 'हाल की क्षरण घटनाएं',
      openAlertCenter: 'अलर्ट केंद्र खोलें',
      noAlertsMessage: 'इस कॉइल के लिए कोई क्षरण अलर्ट दर्ज नहीं है। सामान्य लोरेंत्ज़ सीमा में कार्यरत है।',
      fleetSummaryTitle: 'फ्लीट स्थिति सारांश',
      colSeverity: 'गंभीरता',
      colFault: 'दोष संकेत',
      colAxis: 'अक्ष',
      colResidual: 'अवशेष',
      colSummary: 'सारांश',
      colStatus: 'स्थिति',
      statusAck: 'स्वीकृत',
      statusOpen: 'खुला',
    },
    schematic: {
      title: 'ग्रेडिएंट कॉइल लोरेंत्ज़ अक्ष युग्मन',
      activePrefix: 'सक्रिय',
      bore: 'बोर',
      xSaddle: 'X-अक्ष सैडल',
      ySaddle: 'Y-अक्ष सैडल',
      zSolenoid: 'Z-अक्ष सोलेनॉइड',
      fbgStrain: 'FBG ऑप्टिकल स्ट्रेन',
      coolantDelta: 'मैनिफोल्ड कूलेंट ΔT',
    },
    live: {
      liveDspSuffix: 'लाइव DSP',
      latentPrefix: 'लेटेन्ट d²',
      tcnReconBtn: 'TCN-AE x̂',
      axisSuffix: '-अक्ष',
      pause: 'रोकें',
      resume: 'जारी रखें',
      waveformTitle: 'त्रि-अक्षीय त्वरण और TCN-AE पुनर्निर्माण',
      waveformSubtitle: 'डाइलेटेड कॉज़ल ऑटोएनकोडर बेसलाइन के साथ समय-डोमेन कंपन (m/s²)',
      pointResidualLabel: 'बिंदु-वार पुनर्निर्माण अवशेष ||x_t − x̂_t||²',
      fftTitle: 'हैन-विंडोड पावर स्पेक्ट्रल डेंसिटी (0–10 kHz)',
      fftSubtitle: '600/1200 Hz EPI हार्मोनिक्स बनाम 4.2 kHz डेलैमिनेशन और 6.9 kHz कैविटेशन बैंड',
      rmsAxesLabel: 'RMS X / Y / Z',
      fbgStrainLabel: 'FBG स्ट्रेन',
      acousticLabel: 'ध्वनिक उत्सर्जन',
      scorerBadgeProxy: 'विश्लेषणात्मक TCN-AE प्रॉक्सी',
      scorerBadgeOnnx: 'ONNX रनटाइम TCN-AE',
      faultSimTitle: 'फॉल्ट इंजेक्शन सिम्युलेटर',
      engineerUnlocked: 'इंजीनियर / एडमिन अनलॉक',
      requiresEngineer: 'इंजीनियर या एडमिन साइन-इन आवश्यक',
      degradationSignature: 'क्षरण संकेत',
      targetAxis: 'लक्ष्य कॉइल अक्ष',
      faultIntensity: 'दोष तीव्रता',
      applyFault: 'दोष लागू करें',
      applying: 'लागू हो रहा है…',
      resetHealthy: 'स्वस्थ स्थिति पर रीसेट करें',
      signInInjectError: 'दोष स्थिति लागू करने के लिए इंजीनियर या एडमिन खाते से साइन इन करें।',
      restoredBaseline: 'सामान्य स्वस्थ ग्रेडिएंट बेसलाइन बहाल किया गया।',
      activeSimPrefix: 'सक्रिय सिमुलेशन',
      benchmarkTitle: 'TCN-AE विंडो बेंचमार्क विश्लेषक',
      benchmarkSubtitle: 'स्टेटलेस सर्वर DSP जांच',
      refBenchmarkLabel: 'संदर्भ कंपन बेंचमार्क',
      customSamplesLabel: 'वैकल्पिक कस्टम सैंपल (अल्पविराम से अलग, न्यूनतम 64 बिंदु)',
      customSamplesPlaceholder: 'चयनित संदर्भ बेंचमार्क विंडो का मूल्यांकन करने के लिए खाली छोड़ें…',
      loadSampleBtn: '128-बिंदु सैंपल लोड करें',
      analyzeWindowBtn: 'सिग्नल विंडो का विश्लेषण करें',
      analyzing: 'विश्लेषण हो रहा है…',
      residualOut: 'अवशेष',
      hiOut: 'HI',
      signInAnalyzeError: 'प्रमाणित सर्वर सिग्नल विश्लेषण के लिए Google से साइन इन करें।',
      minSamplesError: 'कम से कम 64 अल्पविराम-अलग संख्यात्मक कंपन सैंपल प्रदान करें।',
      faultOptions: {
        healthy: 'सामान्य स्वस्थ बेसलाइन',
        epoxies_delamination: 'एपॉक्सी रेजिन डेलैमिनेशन (4.2 kHz)',
        turn_to_turn_short: 'टर्न-टू-टर्न शॉर्ट (2.4 / 4.8 kHz)',
        coolant_cavitation: 'कूलेंट मैनिफोल्ड कैविटेशन (6.9 kHz)',
        lorentz_fatigue: 'लोरेंत्ज़ बल थकान बहाव',
        residual_drift: 'ब्रॉडबैंड अवशिष्ट बहाव',
      },
      axisOptions: {
        X: 'X-अक्ष सैडल कॉइल',
        Y: 'Y-अक्ष सैडल कॉइल',
        Z: 'Z-अक्ष सोलेनॉइड कॉइल',
        MULTI: 'मल्टी-अक्ष युग्मित',
      },
      presets: {
        nominal_epi: 'सामान्य 3.0T EPI अनुक्रम (स्वस्थ बेसलाइन)',
        nasa_ims_bearing: 'NASA IMS 20 kHz क्षरण विंडो',
        unsw_rtf_stage2: 'UNSW रन-टू-फेल्योर चरण 2 हार्मोनिक',
        hust_delamination: 'HUST संरचनात्मक डेलैमिनेशन आवेग',
      },
    },
    trends: {
      titlePrefix: 'दीर्घकालिक क्षरण विश्लेषण',
      subtitle: 'रन-टू-फेल्योर हेल्थ इंडेक्स प्रगति, RMS कंपन बहाव, और सहेजे गए स्नैपशॉट',
      saveSnapshot: 'स्नैपशॉट सहेजें',
      saving: 'सहेजा जा रहा है…',
      exportCsv: 'CSV निर्यात करें',
      healthCurveTitle: 'हेल्थ इंडेक्स वक्र',
      healthCurveSubtitle: 'सामान्यीकृत कॉइल स्वास्थ्य सूचकांक (1.00 = सामान्य स्वस्थ स्थिति)',
      residualCompareTitle: 'EWMA अवशेष बनाम RMS त्वरण',
      snapshotsTitle: 'सहेजे गए Firestore डायग्नोस्टिक स्नैपशॉट',
      emptySignedIn: 'इस कॉइल के लिए अभी कोई मैनुअल स्नैपशॉट सहेजा नहीं गया है। वर्तमान लाइव रीडिंग सहेजने के लिए "स्नैपशॉट सहेजें" पर क्लिक करें।',
      emptySignedOut: 'इस स्कैनर के ऐतिहासिक डायग्नोस्टिक स्नैपशॉट देखने और सहेजने के लिए Google से साइन इन करें।',
      signInSnapshotError: 'स्नैपशॉट सहेजने के लिए इंजीनियर या एडमिन खाते से साइन इन करें।',
      snapshotSaved: 'लाइव डायग्नोस्टिक स्नैपशॉट Firestore में सहेजा गया।',
      colRecordedAt: 'दर्ज समय',
      colHealthIndex: 'हेल्थ इंडेक्स',
      colResidual: 'अवशेष',
      colRms: 'RMS X / Y / Z',
      colFbg: 'FBG स्ट्रेन',
      colCoolant: 'कूलेंट ΔT',
    },
    alerts: {
      title: 'अलर्ट ट्राइएज केंद्र',
      subtitle: 'ग्रेडिएंट कॉइल विसंगतियों की क्लिनिकल इंजीनियरिंग समीक्षा और ऑडिट योग्य स्वीकृति',
      searchPlaceholder: 'स्कैनर, दोष मोड या नोट्स खोजें…',
      filterLabel: 'अलर्ट फ़िल्टर करें',
      exportCsv: 'अलर्ट CSV निर्यात करें',
      filters: {
        all: 'सभी',
        open: 'अस्वीकृत',
        critical: 'गंभीर',
        moderate: 'मध्यम',
        early_degradation: 'प्रारंभिक',
        acknowledged: 'सुलझाए गए',
      },
      emptyFiltered: 'चयनित फ़िल्टर मानदंड से कोई अलर्ट मेल नहीं खाता।',
      residualLabel: 'अवशेष',
      hiLabel: 'HI',
      resolutionNote: 'समाधान नोट',
      acknowledged: 'स्वीकृत',
      acknowledgeBtn: 'स्वीकार करें',
      cancelBtn: 'रद्द करें',
      notePlaceholder: 'इंजीनियरिंग निरीक्षण नोट या की गई सुधारात्मक कार्रवाई दर्ज करें…',
      noteAriaLabel: 'इंजीनियरिंग निरीक्षण नोट',
      confirmAck: 'स्वीकृति की पुष्टि करें',
      saving: 'सहेजा जा रहा है…',
      signInAckError: 'अलर्ट स्वीकार करने के लिए इंजीनियर या एडमिन खाते से साइन इन करें।',
      viewerNotice: 'केवल-पढ़ने योग्य दृश्य: क्लिनिकल अलर्ट स्वीकार करने के लिए इंजीनियर या एडमिन भूमिका आवश्यक है।',
    },
    settings: {
      title: 'कैलिब्रेशन सीमाएं और ऑडिट गवर्नेंस',
      subtitle: 'TCN-AE प्रगतिशील गंभीरता सीमाएं सेट करें, RBAC अनुमतियां प्रबंधित करें और ऑडिट लॉग देखें',
      thresholdsTitle: 'गंभीरता सीमाएं',
      earlyLabel: 'चरण 1 प्रारंभिक (95वां)',
      moderateLabel: 'चरण 2 मध्यम (99वां)',
      criticalLabel: 'चरण 3 गंभीर (EVT)',
      lambdaLabel: 'EWMA स्मूथिंग λ (0.05 – 0.50)',
      windowLabel: 'TCN-AE विंडो आकार',
      saveThresholds: 'सीमाएं सहेजें और सिंक करें',
      saving: 'सहेजा जा रहा है…',
      savedSuccess: 'कैलिब्रेटेड सीमाएं Firestore में सहेजी गईं और लाइव DSP इंजन से सिंक की गईं।',
      signInCalibrateError: 'सीमा परिवर्तन सहेजने के लिए इंजीनियर या एडमिन खाते से साइन इन करें।',
      rbacTitle: 'भूमिका-आधारित पहुंच नियंत्रण (RBAC)',
      yourRolePrefix: 'आपकी भूमिका',
      rbacRestrictedInfo: 'टीम भूमिका असाइनमेंट केवल सत्यापित एडमिन खातों तक सीमित है।',
      rbacMatrixInfo: 'व्यूअर टेलीमेट्री देखते हैं; इंजीनियर अलर्ट स्वीकार करते हैं और सीमाएं कैलिब्रेट करते हैं; एडमिन अनुमतियां नियंत्रित करते हैं।',
      noUsersLoaded: 'अभी तक कोई पंजीकृत उपयोगकर्ता प्रोफ़ाइल लोड नहीं हुई है।',
      selfRoleDisabledTitle: 'आप अपनी स्वयं की एडमिन भूमिका नहीं बदल सकते',
      selfDemoteError: 'प्रशासक अपनी स्वयं की भूमिका को संशोधित या कम नहीं कर सकते।',
      roleUpdatedMsg: 'कस्टम क्लेम और उपयोगकर्ता भूमिका अपडेट की गई।',
      roles: {
        viewer: 'व्यूअर',
        engineer: 'इंजीनियर',
        admin: 'एडमिन',
      },
      auditTitle: 'इंजीनियरिंग और सुरक्षा ऑडिट ट्रेल',
      auditSearchPlaceholder: 'ऑडिट प्रविष्टियां फ़िल्टर करें…',
      colTime: 'समय',
      colActor: 'उपयोगकर्ता',
      colAction: 'कार्रवाई',
      colTarget: 'लक्ष्य',
      colSummary: 'सारांश',
      noAuditLogs: 'कोई मेल खाने वाली ऑडिट प्रविष्टि नहीं मिली।',
    },
    common: {
      dismiss: 'बंद करें',
    },
  },
  te: {
    brandSubtitle: 'MRI గ్రేడియంట్ డయాగ్నోస్టిక్స్',
    nav: {
      overview: 'అవలోకనం',
      live: 'లైవ్ పర్యవేక్షణ',
      trends: 'చారిత్రక ధోరణులు',
      alerts: 'హెచ్చరిక కేంద్రం',
      settings: 'క్యాలిబ్రేషన్ & ఆడిట్',
    },
    tabTitles: {
      overview: 'సిస్టమ్ అవలోకనం',
      live: 'లైవ్ టెలిమెట్రీ & డయాగ్నోస్టిక్స్',
      trends: 'చారిత్రక క్షీణత ధోరణులు',
      alerts: 'హెచ్చరిక ట్రయాజ్ కేంద్రం',
      settings: 'క్యాలిబ్రేషన్ & పాలన',
    },
    sidebar: {
      monitoredScanners: 'పర్యవేక్షిస్తున్న స్కానర్లు',
      sessionAccess: 'సెషన్ యాక్సెస్',
      readOnlyPreview: 'రీడ్-ఓన్లీ ప్రివ్యూ',
      language: 'భాష',
      closeNav: 'నావిగేషన్ మెనూ మూసివేయండి',
      openNav: 'నావిగేషన్ మెనూ తెరవండి',
    },
    topbar: {
      activeScanner: 'యాక్టివ్ MRI స్కానర్',
      wsLive: 'లైవ్ WebSocket · 20 kHz',
      wsReconnecting: 'స్ట్రీమ్ మళ్లీ కనెక్ట్ అవుతోంది…',
      wsPreview: 'ప్రివ్యూ · లైవ్ WS కోసం సైన్ ఇన్ చేయండి',
      signIn: 'Google తో సైన్ ఇన్ చేయండి',
      signInShort: 'సైన్ ఇన్',
      signingIn: 'సైన్ ఇన్ అవుతోంది…',
      lightMode: 'లైట్ థీమ్‌కు మారండి',
      darkMode: 'డార్క్ థీమ్‌కు మారండి',
    },
    severity: {
      healthy: 'ఆరోగ్యకరమైన',
      early_degradation: 'ప్రారంభ క్షీణత',
      early_compact: 'ప్రారంభం',
      moderate: 'మధ్యస్థం',
      critical: 'తీవ్రమైన',
    },
    faultModes: {
      epoxies_delamination: 'ఎపాక్సీ డీలామినేషన్',
      turn_to_turn_short: 'టర్న్-టు-టర్న్ షార్ట్',
      coolant_cavitation: 'కూలెంట్ క్యావిటేషన్',
      lorentz_fatigue: 'లోరెంట్జ్ ఫెటీగ్',
      residual_drift: 'రెసిడ్యుయల్ డ్రిఫ్ట్',
      healthy: 'సాధారణ బేస్‌లైన్',
    },
    guidance: {
      title: 'క్లినికల్ మార్గదర్శకం',
      healthy: 'గ్రేడియంట్ కాయిల్ కంపనం ఆరోగ్యకరమైన బేస్‌లైన్‌తో సరిపోలుతోంది. సాధారణ స్కానింగ్ కొనసాగించండి.',
      early_degradation: 'స్వల్ప TCN-AE అవశేష మార్పు గుర్తించబడింది. తదుపరి నిర్వహణలో అకౌస్టిక్ మరియు కూలెంట్ తనిఖీని షెడ్యూల్ చేయండి.',
      moderate: 'నిరంతర నిర్మాణాత్మక లేదా హార్మోనిక్ అసమానత. అధిక-స్లూ EPI స్కాన్లను పరిమితం చేసి ఇంజనీర్ తనిఖీని కేటాయించండి.',
      critical: 'తీవ్రమైన కాయిల్ క్షీణత ప్రమాదం. అత్యవసరం కాని స్కాన్లను నిలిపివేసి కాయిల్ మౌంట్ మరియు కూలింగ్‌ను వెంటనే తనిఖీ చేయండి.',
    },
    overview: {
      modelLabel: 'మోడల్',
      inspectLive: 'లైవ్ వేవ్‌ఫార్మ్స్ చూడండి',
      healthIndexTitle: 'హెల్త్ ఇండెక్స్ (EWMA)',
      activeMode: 'యాక్టివ్ మోడ్',
      residualTitle: 'TCN-AE రీకన్‌స్ట్రక్షన్ రెసిడ్యుయల్',
      stageBoundsPrefix: 'దశ 1 ≥',
      critPrefix: 'తీవ్ర ≥',
      peakAccelTitle: 'గరిష్ట త్రి-అక్ష త్వరణం',
      acousticLabel: 'అకౌస్టిక్',
      coolantAlertsTitle: 'కూలెంట్ ΔT & ఓపెన్ అలర్ట్స్',
      unacknowledgedSingular: 'ఆమోదించని అలర్ట్',
      unacknowledgedPlural: 'ఆమోదించని అలర్ట్స్',
      trajectoryTitle: '24-గంటల హెల్త్ ఇండెక్స్ గమనం',
      trajectorySubtitle: 'దశ 1 మరియు తీవ్ర EVT పరిధులతో EWMA-స్మూత్ కాయిల్ స్థితి సూచిక',
      fullHistory: 'పూర్తి చరిత్ర',
      recentEventsTitle: 'ఇటీవలి క్షీణత సంఘటనలు',
      openAlertCenter: 'అలర్ట్ కేంద్రాన్ని తెరవండి',
      noAlertsMessage: 'ఈ కాయిల్ కోసం క్షీణత హెచ్చరికలు లేవు. సాధారణ లోరెంట్జ్ పరిధిలో పనిచేస్తోంది.',
      fleetSummaryTitle: 'ఫ్లీట్ స్థితి సారాంశం',
      colSeverity: 'తీవ్రత',
      colFault: 'లోప సంకేతం',
      colAxis: 'అక్షం',
      colResidual: 'రెసిడ్యుయల్',
      colSummary: 'సారాంశం',
      colStatus: 'స్థితి',
      statusAck: 'ఆమోదించబడింది',
      statusOpen: 'ఓపెన్',
    },
    schematic: {
      title: 'గ్రేడియంట్ కాయిల్ లోరెంట్జ్ అక్ష కప్లింగ్',
      activePrefix: 'యాక్టివ్',
      bore: 'బోర్',
      xSaddle: 'X-అక్షం సాడిల్',
      ySaddle: 'Y-అక్షం సాడిల్',
      zSolenoid: 'Z-అక్షం సోలెనాయిడ్',
      fbgStrain: 'FBG ఆప్టికల్ స్ట్రెయిన్',
      coolantDelta: 'మానిఫోల్డ్ కూలెంట్ ΔT',
    },
    live: {
      liveDspSuffix: 'లైవ్ DSP',
      latentPrefix: 'లేటెంట్ d²',
      tcnReconBtn: 'TCN-AE x̂',
      axisSuffix: '-అక్షం',
      pause: 'ఆపు',
      resume: 'కొనసాగించు',
      waveformTitle: 'త్రి-అక్ష త్వరణం & TCN-AE పునర్నిర్మాణం',
      waveformSubtitle: 'డైలేటెడ్ కాజల్ ఆటోఎన్‌కోడర్ బేస్‌లైన్‌తో టైమ్-డొమైన్ కంపనం (m/s²)',
      pointResidualLabel: 'పాయింట్-వైజ్ రీకన్‌స్ట్రక్షన్ రెసిడ్యుయల్ ||x_t − x̂_t||²',
      fftTitle: 'హాన్-విండోడ్ పవర్ స్పెక్ట్రల్ డెన్సిటీ (0–10 kHz)',
      fftSubtitle: '600/1200 Hz EPI హార్మోనిక్స్ vs. 4.2 kHz డీలామినేషన్ & 6.9 kHz క్యావిటేషన్ బ్యాండ్లు',
      rmsAxesLabel: 'RMS X / Y / Z',
      fbgStrainLabel: 'FBG స్ట్రెయిన్',
      acousticLabel: 'అకౌస్టిక్ ఉద్గారం',
      scorerBadgeProxy: 'విశ్లేషణాత్మక TCN-AE ప్రాక్సీ',
      scorerBadgeOnnx: 'ONNX రన్‌టైమ్ TCN-AE',
      faultSimTitle: 'ఫాల్ట్ ఇంజెక్షన్ సిమ్యులేటర్',
      engineerUnlocked: 'ఇంజనీర్ / అడ్మిన్ అన్‌లాక్ అయింది',
      requiresEngineer: 'ఇంజనీర్ లేదా అడ్మిన్ సైన్-ఇన్ అవసరం',
      degradationSignature: 'క్షీణత సంకేతం',
      targetAxis: 'లక్ష్య కాయిల్ అక్షం',
      faultIntensity: 'లోప తీవ్రత',
      applyFault: 'ఫాల్ట్ వర్తింపజేయండి',
      applying: 'వర్తింపజేస్తోంది…',
      resetHealthy: 'ఆరోగ్యకర స్థితికి రీసెట్ చేయండి',
      signInInjectError: 'ఫాల్ట్ స్థితులను వర్తింపజేయడానికి ఇంజనీర్ లేదా అడ్మిన్ ఖాతాతో సైన్ ఇన్ చేయండి.',
      restoredBaseline: 'సాధారణ ఆరోగ్యకర గ్రేడియంట్ బేస్‌లైన్ పునరుద్ధరించబడింది.',
      activeSimPrefix: 'యాక్టివ్ సిమ్యులేషన్',
      benchmarkTitle: 'TCN-AE విండో బెంచ్‌మార్క్ విశ్లేషకం',
      benchmarkSubtitle: 'స్టేట్‌లెస్ సర్వర్ DSP తనిఖీ',
      refBenchmarkLabel: 'రిఫరెన్స్ వైబ్రేషన్ బెంచ్‌మార్క్',
      customSamplesLabel: 'ఐచ్ఛిక కస్టమ్ శాంపిల్స్ (కామాతో వేరు చేయబడినవి, కనీసం 64 పాయింట్లు)',
      customSamplesPlaceholder: 'ఎంచుకున్న రిఫరెన్స్ బెంచ్‌మార్క్ విండోను అంచనా వేయడానికి ఖాళీగా ఉంచండి…',
      loadSampleBtn: '128-పాయింట్ శాంపిల్ లోడ్ చేయండి',
      analyzeWindowBtn: 'సిగ్నల్ విండోను విశ్లేషించండి',
      analyzing: 'విశ్లేషిస్తోంది…',
      residualOut: 'రెసిడ్యుయల్',
      hiOut: 'HI',
      signInAnalyzeError: 'ప్రామాణీకరించబడిన సర్వర్ సిగ్నల్ విశ్లేషణ కోసం Google తో సైన్ ఇన్ చేయండి.',
      minSamplesError: 'కనీసం 64 కామాతో వేరు చేయబడిన సంఖ్యా కంపన నమూనాలను అందించండి.',
      faultOptions: {
        healthy: 'సాధారణ ఆరోగ్యకర బేస్‌లైన్',
        epoxies_delamination: 'ఎపాక్సీ రెజిన్ డీలామినేషన్ (4.2 kHz)',
        turn_to_turn_short: 'టర్న్-టు-టర్న్ షార్ట్ (2.4 / 4.8 kHz)',
        coolant_cavitation: 'కూలెంట్ మానిఫోల్డ్ క్యావిటేషన్ (6.9 kHz)',
        lorentz_fatigue: 'లోరెంట్జ్ ఫోర్స్ ఫెటీగ్ డ్రిఫ్ట్',
        residual_drift: 'బ్రాడ్‌బ్యాండ్ రెసిడ్యుయల్ డ్రిఫ్ట్',
      },
      axisOptions: {
        X: 'X-అక్షం సాడిల్ కాయిల్',
        Y: 'Y-అక్షం సాడిల్ కాయిల్',
        Z: 'Z-అక్షం సోలెనాయిడ్ కాయిల్',
        MULTI: 'మల్టీ-యాక్సిస్ కపుల్డ్',
      },
      presets: {
        nominal_epi: 'సాధారణ 3.0T EPI సీక్వెన్స్ (ఆరోగ్యకర బేస్‌లైన్)',
        nasa_ims_bearing: 'NASA IMS 20 kHz క్షీణత విండో',
        unsw_rtf_stage2: 'UNSW రన్-టు-ఫెయిల్యూర్ దశ 2 హార్మోనిక్',
        hust_delamination: 'HUST నిర్మాణాత్మక డీలామినేషన్ ఇంపల్స్',
      },
    },
    trends: {
      titlePrefix: 'దీర్ఘకాలిక క్షీణత విశ్లేషణ',
      subtitle: 'రన్-టు-ఫెయిల్యూర్ హెల్త్ ఇండెక్స్ పురోగతి, RMS కంపన మార్పు & సేవ్ చేసిన స్నాప్‌షాట్లు',
      saveSnapshot: 'స్నాప్‌షాట్ సేవ్ చేయండి',
      saving: 'సేవ్ అవుతోంది…',
      exportCsv: 'CSV ఎగుమతి చేయండి',
      healthCurveTitle: 'హెల్త్ ఇండెక్స్ వక్రరేఖ',
      healthCurveSubtitle: 'నార్మలైజ్డ్ కాయిల్ హెల్త్ ఇండెక్స్ (1.00 = సాధారణ ఆరోగ్యకర స్థితి)',
      residualCompareTitle: 'EWMA రెసిడ్యుయల్ vs. RMS త్వరణం',
      snapshotsTitle: 'సేవ్ చేయబడిన Firestore డయాగ్నోస్టిక్ స్నాప్‌షాట్లు',
      emptySignedIn: 'ఈ కాయిల్ కోసం ఇంకా మాన్యువల్ స్నాప్‌షాట్లు సేవ్ చేయబడలేదు. ప్రస్తుత రీడింగ్ సేవ్ చేయడానికి "స్నాప్‌షాట్ సేవ్ చేయండి" పై క్లిక్ చేయండి.',
      emptySignedOut: 'ఈ స్కానర్ కోసం చారిత్రక డయాగ్నోస్టిక్ స్నాప్‌షాట్లను చూడటానికి మరియు సేవ్ చేయడానికి Google తో సైన్ ఇన్ చేయండి.',
      signInSnapshotError: 'స్నాప్‌షాట్లను సేవ్ చేయడానికి ఇంజనీర్ లేదా అడ్మిన్ ఖాతాతో సైన్ ఇన్ చేయండి.',
      snapshotSaved: 'లైవ్ డయాగ్నోస్టిక్ స్నాప్‌షాట్ Firestore లో సేవ్ చేయబడింది.',
      colRecordedAt: 'నమోదు సమయం',
      colHealthIndex: 'హెల్త్ ఇండెక్స్',
      colResidual: 'రెసిడ్యుయల్',
      colRms: 'RMS X / Y / Z',
      colFbg: 'FBG స్ట్రెయిన్',
      colCoolant: 'కూలెంట్ ΔT',
    },
    alerts: {
      title: 'అలర్ట్ ట్రయాజ్ కేంద్రం',
      subtitle: 'గ్రేడియంట్ కాయిల్ అసమానతల క్లినికల్ ఇంజనీరింగ్ సమీక్ష మరియు ఆడిట్ ఆమోదం',
      searchPlaceholder: 'స్కానర్, లోప మోడ్ లేదా నోట్స్ వెతకండి…',
      filterLabel: 'అలర్ట్లను ఫిల్టర్ చేయండి',
      exportCsv: 'అలర్ట్స్ CSV ఎగుమతి',
      filters: {
        all: 'అన్నీ',
        open: 'ఆమోదించనివి',
        critical: 'తీవ్రమైన',
        moderate: 'మధ్యస్థం',
        early_degradation: 'ప్రారంభం',
        acknowledged: 'పరిష్కరించినవి',
      },
      emptyFiltered: 'ఎంచుకున్న ఫిల్టర్ ప్రమాణాలకు సరిపోయే అలర్ట్లు లేవు.',
      residualLabel: 'రెసిడ్యుయల్',
      hiLabel: 'HI',
      resolutionNote: 'పరిష్కార గమనిక',
      acknowledged: 'ఆమోదించబడింది',
      acknowledgeBtn: 'ఆమోదించు',
      cancelBtn: 'రద్దు చేయి',
      notePlaceholder: 'ఇంజనీరింగ్ తనిఖీ గమనిక లేదా తీసుకున్న దిద్దుబాటు చర్యను నమోదు చేయండి…',
      noteAriaLabel: 'ఇంజనీరింగ్ తనిఖీ గమనిక',
      confirmAck: 'ఆమోదాన్ని నిర్ధారించండి',
      saving: 'సేవ్ అవుతోంది…',
      signInAckError: 'అలర్ట్లను ఆమోదించడానికి ఇంజనీర్ లేదా అడ్మిన్ ఖాతాతో సైన్ ఇన్ చేయండి.',
      viewerNotice: 'రీడ్-ఓన్లీ వీక్షణ: క్లినికల్ అలర్ట్లను ఆమోదించడానికి ఇంజనీర్ లేదా అడ్మిన్ పాత్ర అవసరం.',
    },
    settings: {
      title: 'క్యాలిబ్రేషన్ పరిధులు & ఆడిట్ పాలన',
      subtitle: 'TCN-AE తీవ్రత పరిధులను కాన్ఫిగర్ చేయండి, RBAC అనుమతులను నిర్వహించండి & ఆడిట్ లాగ్లను సమీక్షించండి',
      thresholdsTitle: 'తీవ్రత పరిధులు',
      earlyLabel: 'దశ 1 ప్రారంభం (95వ)',
      moderateLabel: 'దశ 2 మధ్యస్థం (99వ)',
      criticalLabel: 'దశ 3 తీవ్రమైన (EVT)',
      lambdaLabel: 'EWMA స్మూతింగ్ λ (0.05 – 0.50)',
      windowLabel: 'TCN-AE విండో పరిమాణం',
      saveThresholds: 'పరిధులను సేవ్ & సింక్ చేయండి',
      saving: 'సేవ్ అవుతోంది…',
      savedSuccess: 'క్యాలిబ్రేటెడ్ పరిధులు Firestore లో సేవ్ చేయబడ్డాయి మరియు లైవ్ DSP ఇంజిన్‌తో సింక్ అయ్యాయి.',
      signInCalibrateError: 'పరిధి మార్పులను సేవ్ చేయడానికి ఇంజనీర్ లేదా అడ్మిన్ ఖాతాతో సైన్ ఇన్ చేయండి.',
      rbacTitle: 'పాత్ర-ఆధారిత యాక్సెస్ నియంత్రణ (RBAC)',
      yourRolePrefix: 'మీ పాత్ర',
      rbacRestrictedInfo: 'బృంద పాత్ర కేటాయింపు ధృవీకరించబడిన అడ్మిన్ ఖాతాలకు మాత్రమే పరిమితం చేయబడింది.',
      rbacMatrixInfo: 'వీక్షకులు టెలిమెట్రీని చూస్తారు; ఇంజనీర్లు అలర్ట్లను ఆమోదిస్తారు & పరిధులను క్యాలిబ్రేట్ చేస్తారు; అడ్మిన్లు అనుమతులను నిర్వహిస్తారు.',
      noUsersLoaded: 'నమోదైన వినియోగదారు ప్రొఫైళ్లు ఇంకా లోడ్ కాలేదు.',
      selfRoleDisabledTitle: 'మీ స్వంత అడ్మిన్ పాత్రను మార్చలేరు',
      selfDemoteError: 'నిర్వాహకులు తమ స్వంత పాత్రను మార్చలేరు లేదా తగ్గించలేరు.',
      roleUpdatedMsg: 'కస్టమ్ క్లెయిమ్ మరియు వినియోగదారు పాత్ర నవీకరించబడింది.',
      roles: {
        viewer: 'వీక్షకుడు',
        engineer: 'ఇంజనీర్',
        admin: 'అడ్మిన్',
      },
      auditTitle: 'ఇంజనీరింగ్ & భద్రతా ఆడిట్ ట్రయల్',
      auditSearchPlaceholder: 'ఆడిట్ ఎంట్రీలను ఫిల్టర్ చేయండి…',
      colTime: 'సమయం',
      colActor: 'వినియోగదారు',
      colAction: 'చర్య',
      colTarget: 'లక్ష్యం',
      colSummary: 'సారాంశం',
      noAuditLogs: 'సరిపోయే ఆడిట్ ఎంట్రీలు కనుగొనబడలేదు.',
    },
    common: {
      dismiss: 'మూసివేయండి',
    },
  },
};
