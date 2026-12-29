export type AppLanguage = 'en' | 'hi' | 'te' | 'ta' | 'es';

export const LANGUAGE_LABELS: Record<AppLanguage, { code: string; native: string; name: string }> = {
  en: { code: 'EN', native: 'English', name: 'English' },
  hi: { code: 'हि', native: 'हिन्दी', name: 'Hindi' },
  te: { code: 'తె', native: 'తెలుగు', name: 'Telugu' },
  ta: { code: 'த', native: 'தமிழ்', name: 'Tamil' },
  es: { code: 'ES', native: 'Español', name: 'Spanish' },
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
    ariaPrefix: string;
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
    inspectWindowBtn: string;
    hideWindowBtn: string;
    analyzeCanonicalBtn: string;
    downloadJsonBtn: string;
    canonicalWindowTitle: string;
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
    loadMore: string;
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
  charts: {
    stage1Limit: string;
    criticalLimit: string;
    healthIndex: string;
    xAxisSeries: string;
    yAxisSeries: string;
    zAxisSeries: string;
    tcnReconSeries: string;
    pointResidualSeries: string;
    livePsdSeries: string;
    healthyBaselineSeries: string;
    ewmaResidualSeries: string;
    rmsAccelSeries: string;
  };
  common: {
    dismiss: string;
    guest: string;
  };
  errorBoundary: {
    title: string;
    defaultMessage: string;
    reloadButton: string;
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
      ariaPrefix: 'Cross-sectional schematic of gradient coil axes and optical strain sensors for',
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
      inspectWindowBtn: 'Inspect Raw Window',
      hideWindowBtn: 'Hide Window',
      analyzeCanonicalBtn: 'Analyze Canonical Window',
      downloadJsonBtn: 'Download JSON',
      canonicalWindowTitle: 'Canonical Tri-Axial Window (v1.0.0)',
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
      loadMore: 'Load more',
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
    charts: {
      stage1Limit: 'Stage 1 (0.75)',
      criticalLimit: 'Critical (0.50)',
      healthIndex: 'Health Index',
      xAxisSeries: 'X-Axis (m/s²)',
      yAxisSeries: 'Y-Axis (m/s²)',
      zAxisSeries: 'Z-Axis (m/s²)',
      tcnReconSeries: 'TCN-AE Recon',
      pointResidualSeries: 'Point Residual ||x-x̂||²',
      livePsdSeries: 'Live PSD (dB)',
      healthyBaselineSeries: 'Healthy Baseline (dB)',
      ewmaResidualSeries: 'EWMA Residual',
      rmsAccelSeries: 'RMS Accel (m/s²)',
    },
    common: {
      dismiss: 'Dismiss',
      guest: 'Guest',
    },
    errorBoundary: {
      title: 'Telemetry Workspace Recovery',
      defaultMessage: 'An unexpected application error occurred.',
      reloadButton: 'Reload Workspace',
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
      ariaPrefix: 'ग्रेडिएंट कॉइल अक्ष और ऑप्टिकल स्ट्रेन सेंसर का अनुप्रस्थ आरेख',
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
      inspectWindowBtn: 'कच्ची विंडो देखें',
      hideWindowBtn: 'विंडो छिपाएँ',
      analyzeCanonicalBtn: 'कैनोनिकल विंडो विश्लेषित करें',
      downloadJsonBtn: 'JSON डाउनलोड करें',
      canonicalWindowTitle: 'कैनोनिकल त्रि-अक्षीय विंडो (v1.0.0)',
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
      loadMore: 'और लोड करें',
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
    charts: {
      stage1Limit: 'चरण 1 (0.75)',
      criticalLimit: 'गंभीर (0.50)',
      healthIndex: 'हेल्थ इंडेक्स',
      xAxisSeries: 'X-अक्ष (m/s²)',
      yAxisSeries: 'Y-अक्ष (m/s²)',
      zAxisSeries: 'Z-अक्ष (m/s²)',
      tcnReconSeries: 'TCN-AE पुनर्निर्माण',
      pointResidualSeries: 'बिंदु अवशेष ||x-x̂||²',
      livePsdSeries: 'लाइव PSD (dB)',
      healthyBaselineSeries: 'स्वस्थ बेसलाइन (dB)',
      ewmaResidualSeries: 'EWMA अवशेष',
      rmsAccelSeries: 'RMS त्वरण (m/s²)',
    },
    common: {
      dismiss: 'बंद करें',
      guest: 'अतिथि',
    },
    errorBoundary: {
      title: 'टेलीमेट्री कार्यक्षेत्र पुनर्प्राप्ति',
      defaultMessage: 'एक अप्रत्याशित एप्लिकेशन त्रुटि हुई।',
      reloadButton: 'कार्यक्षेत्र पुनः लोड करें',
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
      ariaPrefix: 'గ్రేడియంట్ కాయిల్ అక్షాలు మరియు ఆప్టికల్ స్ట్రెయిన్ సెన్సార్ల క్రాస్-సెక్షనల్ రేఖాచిత్రం',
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
      inspectWindowBtn: 'రా విండోను చూడండి',
      hideWindowBtn: 'విండోను దాచండి',
      analyzeCanonicalBtn: 'కెనోనికల్ విండో విశ్లేషించండి',
      downloadJsonBtn: 'JSON డౌన్‌లోడ్ చేయండి',
      canonicalWindowTitle: 'కెనోనికల్ త్రి-అక్ష విండో (v1.0.0)',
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
      loadMore: 'మరిన్ని లోడ్ చేయండి',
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
    charts: {
      stage1Limit: 'దశ 1 (0.75)',
      criticalLimit: 'తీవ్రమైన (0.50)',
      healthIndex: 'హెల్త్ ఇండెక్స్',
      xAxisSeries: 'X-అక్షం (m/s²)',
      yAxisSeries: 'Y-అక్షం (m/s²)',
      zAxisSeries: 'Z-అక్షం (m/s²)',
      tcnReconSeries: 'TCN-AE పునర్నిర్మాణం',
      pointResidualSeries: 'పాయింట్ రెసిడ్యుయల్ ||x-x̂||²',
      livePsdSeries: 'లైవ్ PSD (dB)',
      healthyBaselineSeries: 'ఆరోగ్యకర బేస్‌లైన్ (dB)',
      ewmaResidualSeries: 'EWMA రెసిడ్యుయల్',
      rmsAccelSeries: 'RMS త్వరణం (m/s²)',
    },
    common: {
      dismiss: 'మూసివేయండి',
      guest: 'అతిథి',
    },
    errorBoundary: {
      title: 'టెలిమెట్రీ వర్క్‌స్పేస్ పునరుద్ధరణ',
      defaultMessage: 'అనుకోని అప్లికేషన్ లోపం సంభవించింది.',
      reloadButton: 'వర్క్‌స్పేస్ రీలోడ్ చేయండి',
    },
  },
  ta: {
    brandSubtitle: 'MRI கிரேடியன்ட் கண்டறிதல்',
    nav: {
      overview: 'மேலோட்டம்',
      live: 'நேரலை கண்காணிப்பு',
      trends: 'வரலாற்று போக்குகள்',
      alerts: 'எச்சரிக்கை மையம்',
      settings: 'அளவுத்திருத்தம் & தணிக்கை',
    },
    tabTitles: {
      overview: 'கணினி மேலோட்டம்',
      live: 'நேரலை டெலிமெட்ரி & கண்டறிதல்',
      trends: 'வரலாற்று சிதைவு போக்குகள்',
      alerts: 'எச்சரிக்கை வரிசைப்படுத்தல் மையம்',
      settings: 'அளவுத்திருத்தம் & ஆளுமை',
    },
    sidebar: {
      monitoredScanners: 'கண்காணிக்கப்படும் ஸ்கேனர்கள்',
      sessionAccess: 'அமர்வு அணுகல்',
      readOnlyPreview: 'படிக்க மட்டும் முன்னோட்டம்',
      language: 'மொழி',
      closeNav: 'வழிசெலுத்தல் மெனுவை மூடு',
      openNav: 'வழிசெலுத்தல் மெனுவை திற',
    },
    topbar: {
      activeScanner: 'செயலில் உள்ள MRI ஸ்கேனர்',
      wsLive: 'நேரலை WebSocket · 20 kHz',
      wsReconnecting: 'ஸ்ட்ரீம் மீண்டும் இணைகிறது…',
      wsPreview: 'முன்னோட்டம் · நேரலை WS-க்கு உள்நுழையவும்',
      signIn: 'Google உடன் உள்நுழையவும்',
      signInShort: 'உள்நுழைக',
      signingIn: 'உள்நுழைகிறது…',
      lightMode: 'லைட் தீமுக்கு மாறவும்',
      darkMode: 'டார்க் தீமுக்கு மாறவும்',
    },
    severity: {
      healthy: 'ஆரோக்கியமானது',
      early_degradation: 'ஆரம்ப சிதைவு',
      early_compact: 'ஆரம்பம்',
      moderate: 'மிதமானது',
      critical: 'தீவிரமானது',
    },
    faultModes: {
      epoxies_delamination: 'எபாக்ஸி பிரிதல்',
      turn_to_turn_short: 'சுற்று-க்கு-சுற்று குறுஞ்சுற்று',
      coolant_cavitation: 'குளிரூட்டி குழிவுறுதல்',
      lorentz_fatigue: 'லாரன்ட்ஸ் சோர்வு',
      residual_drift: 'எஞ்சிய சறுக்கல்',
      healthy: 'சாதாரண அடிப்படை',
    },
    guidance: {
      title: 'மருத்துவ வழிகாட்டுதல்',
      healthy: 'கிரேடியன்ட் சுருள் அதிர்வு ஆரோக்கியமான அடிப்படை நிலையுடன் பொருந்துகிறது. வழக்கமான ஸ்கேனிங்கைத் தொடரவும்.',
      early_degradation: 'சிறிய TCN-AE எஞ்சிய சறுக்கல் கண்டறியப்பட்டது. அடுத்த பராமரிப்பில் ஒலி மற்றும் குளிரூட்டி சோதனையைத் திட்டமிடுங்கள்.',
      moderate: 'தொடர்ச்சியான கட்டமைப்பு அல்லது ஹார்மோனிக் முரண்பாடு. அதிக-ஸ்லூ EPI ஸ்கேன்களைக் கட்டுப்படுத்தி பொறியாளர் ஆய்வை ஒதுக்கவும்.',
      critical: 'தீவிர சுருள் சிதைவு அபாயம். அவசரமற்ற ஸ்கேன்களை நிறுத்தி, சுருள் மவுண்ட் மற்றும் குளிரூட்டலை உடனடியாகச் சரிபார்க்கவும்.',
    },
    overview: {
      modelLabel: 'மாதிரி',
      inspectLive: 'நேரலை அலைவடிவங்களைப் பார்',
      healthIndexTitle: 'ஆரோக்கிய குறியீடு (EWMA)',
      activeMode: 'செயலில் உள்ள நிலை',
      residualTitle: 'TCN-AE மறுகட்டமைப்பு எஞ்சியது',
      stageBoundsPrefix: 'நிலை 1 ≥',
      critPrefix: 'தீவிரம் ≥',
      peakAccelTitle: 'உச்ச முப்பரிமாண முடுக்கம்',
      acousticLabel: 'ஒலி',
      coolantAlertsTitle: 'குளிரூட்டி ΔT & திறந்த எச்சரிக்கைகள்',
      unacknowledgedSingular: 'ஏற்கப்படாத எச்சரிக்கை',
      unacknowledgedPlural: 'ஏற்கப்படாத எச்சரிக்கைகள்',
      trajectoryTitle: '24-மணி நேர ஆரோக்கிய குறியீடு பாதை',
      trajectorySubtitle: 'நிலை 1 மற்றும் தீவிர EVT வரம்புகளுக்கு எதிராக EWMA-மென்மையாக்கப்பட்ட சுருள் நிலை குறியீடு',
      fullHistory: 'முழு வரலாறு',
      recentEventsTitle: 'சமீபத்திய சிதைவு நிகழ்வுகள்',
      openAlertCenter: 'எச்சரிக்கை மையத்தைத் திற',
      noAlertsMessage: 'இந்த சுருளுக்கு சிதைவு எச்சரிக்கைகள் எதுவும் பதிவாகவில்லை. சாதாரண லாரன்ட்ஸ் வரம்பில் செயல்படுகிறது.',
      fleetSummaryTitle: 'கணினி தொகுப்பு சுருக்கம்',
      colSeverity: 'தீவிரம்',
      colFault: 'பழுது குறியீடு',
      colAxis: 'அச்சு',
      colResidual: 'எஞ்சியது',
      colSummary: 'சுருக்கம்',
      colStatus: 'நிலை',
      statusAck: 'ஏற்கப்பட்டது',
      statusOpen: 'திறந்தது',
    },
    schematic: {
      title: 'கிரேடியன்ட் சுருள் லாரன்ட்ஸ் அச்சு இணைப்பு',
      activePrefix: 'செயலில்',
      bore: 'துளை',
      xSaddle: 'X-அச்சு சேணம்',
      ySaddle: 'Y-அச்சு சேணம்',
      zSolenoid: 'Z-அச்சு சோலனாய்டு',
      fbgStrain: 'FBG ஒளியியல் திரிபு',
      coolantDelta: 'மேனிபோல்ட் குளிரூட்டி ΔT',
      ariaPrefix: 'கிரேடியன்ட் சுருள் அச்சுகள் மற்றும் ஒளியியல் திரிபு சென்சார்களின் குறுக்குவெட்டு வரைபடம்',
    },
    live: {
      liveDspSuffix: 'நேரலை DSP',
      latentPrefix: 'மறைநிலை d²',
      tcnReconBtn: 'TCN-AE x̂',
      axisSuffix: '-அச்சு',
      pause: 'இடைநிறுத்து',
      resume: 'தொடர்',
      waveformTitle: 'முப்பரிமாண முடுக்கம் & TCN-AE மறுகட்டமைப்பு',
      waveformSubtitle: 'விரிவுபடுத்தப்பட்ட காரண ஆட்டோஎன்கோடர் அடிப்படையுடன் நேர-கள அதிர்வு (m/s²)',
      pointResidualLabel: 'புள்ளி-வாரியான மறுகட்டமைப்பு எஞ்சியது ||x_t − x̂_t||²',
      fftTitle: 'ஹான்-சாளர சக்தி நிறமாலை அடர்த்தி (0–10 kHz)',
      fftSubtitle: '600/1200 Hz EPI ஹார்மோனிக்குகள் vs. 4.2 kHz பிரிதல் & 6.9 kHz குழிவுறுதல் பட்டைகள்',
      rmsAxesLabel: 'RMS X / Y / Z',
      fbgStrainLabel: 'FBG திரிபு',
      acousticLabel: 'ஒலி உமிழ்வு',
      scorerBadgeProxy: 'பகுப்பாய்வு TCN-AE ப்ராக்ஸி',
      scorerBadgeOnnx: 'ONNX இயக்க நேர TCN-AE',
      faultSimTitle: 'பழுது ஊசி சிமுலேட்டர்',
      engineerUnlocked: 'பொறியாளர் / நிர்வாகி திறக்கப்பட்டது',
      requiresEngineer: 'பொறியாளர் அல்லது நிர்வாகி உள்நுழைவு தேவை',
      degradationSignature: 'சிதைவு குறியீடு',
      targetAxis: 'இலக்கு சுருள் அச்சு',
      faultIntensity: 'பழுது தீவிரம்',
      applyFault: 'பழுதைப் பயன்படுத்து',
      applying: 'பயன்படுத்துகிறது…',
      resetHealthy: 'ஆரோக்கிய நிலைக்கு மீட்டமை',
      signInInjectError: 'பழுது நிலைகளைப் பயன்படுத்த பொறியாளர் அல்லது நிர்வாகி கணக்கில் உள்நுழையவும்.',
      restoredBaseline: 'சாதாரண ஆரோக்கியமான கிரேடியன்ட் அடிப்படை மீட்டமைக்கப்பட்டது.',
      activeSimPrefix: 'செயலில் உள்ள சிமுலேஷன்',
      benchmarkTitle: 'TCN-AE சாளர அளவுகோல் பகுப்பாய்வி',
      benchmarkSubtitle: 'நிலையற்ற சேவையக DSP சோதனை',
      refBenchmarkLabel: 'குறிப்பு அதிர்வு அளவுகோல்',
      customSamplesLabel: 'விருப்ப தனிப்பயன் மாதிரிகள் (காற்புள்ளியால் பிரிக்கப்பட்டது, குறைந்தது 64 புள்ளிகள்)',
      customSamplesPlaceholder: 'தேர்ந்தெடுக்கப்பட்ட குறிப்பு அளவுகோல் சாளரத்தை மதிப்பிட காலியாக விடவும்…',
      loadSampleBtn: '128-புள்ளி மாதிரியை ஏற்று',
      analyzeWindowBtn: 'சிக்னல் சாளரத்தை பகுப்பாய்வு செய்',
      analyzing: 'பகுப்பாய்வு செய்கிறது…',
      residualOut: 'எஞ்சியது',
      hiOut: 'HI',
      signInAnalyzeError: 'அங்கீகரிக்கப்பட்ட சேவையக சிக்னல் பகுப்பாய்விற்கு Google உடன் உள்நுழையவும்.',
      minSamplesError: 'குறைந்தது 64 காற்புள்ளியால் பிரிக்கப்பட்ட எண் அதிர்வு மாதிரிகளை வழங்கவும்.',
      inspectWindowBtn: 'மூல சாளரத்தைப் பார்க்கவும்',
      hideWindowBtn: 'சாளரத்தை மறைக்கவும்',
      analyzeCanonicalBtn: 'கெனோனிக்கல் சாளரத்தை பகுப்பாய்வு செய்க',
      downloadJsonBtn: 'JSON பதிவிறக்கவும்',
      canonicalWindowTitle: 'கெனோனிக்கல் முப்பரிமாண சாளரம் (v1.0.0)',
      faultOptions: {
        healthy: 'சாதாரண ஆரோக்கிய அடிப்படை',
        epoxies_delamination: 'எபாக்ஸி ரெசின் பிரிதல் (4.2 kHz)',
        turn_to_turn_short: 'சுற்று-க்கு-சுற்று குறுஞ்சுற்று (2.4 / 4.8 kHz)',
        coolant_cavitation: 'குளிரூட்டி மேனிபோல்ட் குழிவுறுதல் (6.9 kHz)',
        lorentz_fatigue: 'லாரன்ட்ஸ் விசை சோர்வு சறுக்கல்',
        residual_drift: 'பிராட்பேண்ட் எஞ்சிய சறுக்கல்',
      },
      axisOptions: {
        X: 'X-அச்சு சேணச் சுருள்',
        Y: 'Y-அச்சு சேணச் சுருள்',
        Z: 'Z-அச்சு சோலனாய்டு சுருள்',
        MULTI: 'பல-அச்சு இணைக்கப்பட்டது',
      },
      presets: {
        nominal_epi: 'சாதாரண 3.0T EPI வரிசை (ஆரோக்கிய அடிப்படை)',
        nasa_ims_bearing: 'NASA IMS 20 kHz சிதைவு சாளரம்',
        unsw_rtf_stage2: 'UNSW பழுது வரை இயக்க நிலை 2 ஹார்மோனிக்',
        hust_delamination: 'HUST கட்டமைப்பு பிரிதல் துடிப்பு',
      },
    },
    trends: {
      titlePrefix: 'நீண்டகால சிதைவு பகுப்பாய்வு',
      subtitle: 'பழுது வரை இயக்க ஆரோக்கிய குறியீடு முன்னேற்றம், RMS அதிர்வு மாற்றம் & சேமிக்கப்பட்ட ஸ்னாப்ஷாட்கள்',
      saveSnapshot: 'ஸ்னாப்ஷாட்டை சேமி',
      saving: 'சேமிக்கிறது…',
      exportCsv: 'CSV ஏற்றுமதி செய்',
      healthCurveTitle: 'ஆரோக்கிய குறியீடு வளைவு',
      healthCurveSubtitle: 'இயல்பாக்கப்பட்ட சுருள் ஆரோக்கிய குறியீடு (1.00 = சாதாரண ஆரோக்கிய நிலை)',
      residualCompareTitle: 'EWMA எஞ்சியது vs. RMS முடுக்கம்',
      snapshotsTitle: 'சேமிக்கப்பட்ட Firestore கண்டறியும் ஸ்னாப்ஷாட்கள்',
      emptySignedIn: 'இந்த சுருளுக்கு இன்னும் கைமுறை ஸ்னாப்ஷாட்கள் சேமிக்கப்படவில்லை. தற்போதைய நேரலை அளவீட்டைச் சேமிக்க "ஸ்னாப்ஷாட்டை சேமி" என்பதைக் கிளிக் செய்யவும்.',
      emptySignedOut: 'இந்த ஸ்கேனருக்கான வரலாற்று கண்டறியும் ஸ்னாப்ஷாட்களைக் காண மற்றும் சேமிக்க Google உடன் உள்நுழையவும்.',
      signInSnapshotError: 'ஸ்னாப்ஷாட்களைச் சேமிக்க பொறியாளர் அல்லது நிர்வாகி கணக்கில் உள்நுழையவும்.',
      snapshotSaved: 'நேரலை கண்டறியும் ஸ்னாப்ஷாட் Firestore-இல் சேமிக்கப்பட்டது.',
      colRecordedAt: 'பதிவு செய்த நேரம்',
      colHealthIndex: 'ஆரோக்கிய குறியீடு',
      colResidual: 'எஞ்சியது',
      colRms: 'RMS X / Y / Z',
      colFbg: 'FBG திரிபு',
      colCoolant: 'குளிரூட்டி ΔT',
      loadMore: 'மேலும் ஏற்றவும்',
    },
    alerts: {
      title: 'எச்சரிக்கை வரிசைப்படுத்தல் மையம்',
      subtitle: 'கிரேடியன்ட் சுருள் முரண்பாடுகளின் மருத்துவ பொறியியல் மதிப்பாய்வு மற்றும் தணிக்கை ஏற்பு',
      searchPlaceholder: 'ஸ்கேனர், பழுது நிலை அல்லது குறிப்புகளைத் தேடு…',
      filterLabel: 'எச்சரிக்கைகளை வடிகட்டு',
      exportCsv: 'எச்சரிக்கைகள் CSV ஏற்றுமதி',
      filters: {
        all: 'அனைத்தும்',
        open: 'ஏற்கப்படாதவை',
        critical: 'தீவிரமானவை',
        moderate: 'மிதமானவை',
        early_degradation: 'ஆரம்பம்',
        acknowledged: 'தீர்க்கப்பட்டவை',
      },
      emptyFiltered: 'தேர்ந்தெடுக்கப்பட்ட வடிகட்டி நிபந்தனைகளுக்குப் பொருந்தும் எச்சரிக்கைகள் இல்லை.',
      residualLabel: 'எஞ்சியது',
      hiLabel: 'HI',
      resolutionNote: 'தீர்வு குறிப்பு',
      acknowledged: 'ஏற்கப்பட்டது',
      acknowledgeBtn: 'ஏற்றுக்கொள்',
      cancelBtn: 'ரத்து செய்',
      notePlaceholder: 'பொறியியல் ஆய்வுக் குறிப்பு அல்லது எடுத்த திருத்த நடவடிக்கையை உள்ளிடவும்…',
      noteAriaLabel: 'பொறியியல் ஆய்வுக் குறிப்பு',
      confirmAck: 'ஏற்பை உறுதி செய்',
      saving: 'சேமிக்கிறது…',
      signInAckError: 'எச்சரிக்கைகளை ஏற்க பொறியாளர் அல்லது நிர்வாகி கணக்கில் உள்நுழையவும்.',
      viewerNotice: 'படிக்க மட்டும் காட்சி: மருத்துவ எச்சரிக்கைகளை ஏற்க பொறியாளர் அல்லது நிர்வாகி பங்கு தேவை.',
    },
    settings: {
      title: 'அளவுத்திருத்த வரம்புகள் & தணிக்கை ஆளுமை',
      subtitle: 'TCN-AE படிப்படியான தீவிர வரம்புகளை உள்ளமைக்கவும், RBAC அனுமதிகளை நிர்வகிக்கவும் & தணிக்கை பதிவுகளைப் பார்வையிடவும்',
      thresholdsTitle: 'தீவிர வரம்புகள்',
      earlyLabel: 'நிலை 1 ஆரம்பம் (95வது)',
      moderateLabel: 'நிலை 2 மிதமானது (99வது)',
      criticalLabel: 'நிலை 3 தீவிரம் (EVT)',
      lambdaLabel: 'EWMA மென்மையாக்கல் λ (0.05 – 0.50)',
      windowLabel: 'TCN-AE சாளர அளவு',
      saveThresholds: 'வரம்புகளை சேமி & ஒத்திசை',
      saving: 'சேமிக்கிறது…',
      savedSuccess: 'அளவுத்திருத்த வரம்புகள் Firestore-இல் சேமிக்கப்பட்டு நேரலை DSP இயந்திரத்துடன் ஒத்திசைக்கப்பட்டன.',
      signInCalibrateError: 'வரம்பு மாற்றங்களைச் சேமிக்க பொறியாளர் அல்லது நிர்வாகி கணக்கில் உள்நுழையவும்.',
      rbacTitle: 'பங்கு-அடிப்படையிலான அணுகல் கட்டுப்பாடு (RBAC)',
      yourRolePrefix: 'உங்கள் பங்கு',
      rbacRestrictedInfo: 'குழு பங்கு ஒதுக்கீடு சரிபார்க்கப்பட்ட நிர்வாகி கணக்குகளுக்கு மட்டுமே.',
      rbacMatrixInfo: 'பார்வையாளர்கள் டெலிமெட்ரியைக் காண்கிறார்கள்; பொறியாளர்கள் எச்சரிக்கைகளை ஏற்று வரம்புகளை அளவீடு செய்கிறார்கள்; நிர்வாகிகள் அனுமதிகளை நிர்வகிக்கிறார்கள்.',
      noUsersLoaded: 'பதிவுசெய்யப்பட்ட பயனர் சுயவிவரங்கள் இன்னும் ஏற்றப்படவில்லை.',
      selfRoleDisabledTitle: 'உங்கள் சொந்த நிர்வாகி பங்கை மாற்ற முடியாது',
      selfDemoteError: 'நிர்வாகிகள் தங்கள் சொந்த பங்கை மாற்றவோ குறைக்கவோ முடியாது.',
      roleUpdatedMsg: 'தனிப்பயன் உரிமைகோரல் & பயனர் பங்கு புதுப்பிக்கப்பட்டது.',
      roles: {
        viewer: 'பார்வையாளர்',
        engineer: 'பொறியாளர்',
        admin: 'நிர்வாகி',
      },
      auditTitle: 'பொறியியல் & பாதுகாப்பு தணிக்கைத் தடம்',
      auditSearchPlaceholder: 'தணிக்கை பதிவுகளை வடிகட்டு…',
      colTime: 'நேரம்',
      colActor: 'பயனர்',
      colAction: 'செயல்',
      colTarget: 'இலக்கு',
      colSummary: 'சுருக்கம்',
      noAuditLogs: 'பொருந்தும் தணிக்கை பதிவுகள் எதுவும் இல்லை.',
    },
    charts: {
      stage1Limit: 'நிலை 1 (0.75)',
      criticalLimit: 'தீவிரம் (0.50)',
      healthIndex: 'ஆரோக்கிய குறியீடு',
      xAxisSeries: 'X-அச்சு (m/s²)',
      yAxisSeries: 'Y-அச்சு (m/s²)',
      zAxisSeries: 'Z-அச்சு (m/s²)',
      tcnReconSeries: 'TCN-AE மறுகட்டமைப்பு',
      pointResidualSeries: 'புள்ளி எஞ்சியது ||x-x̂||²',
      livePsdSeries: 'நேரலை PSD (dB)',
      healthyBaselineSeries: 'ஆரோக்கிய அடிப்படை (dB)',
      ewmaResidualSeries: 'EWMA எஞ்சியது',
      rmsAccelSeries: 'RMS முடுக்கம் (m/s²)',
    },
    common: {
      dismiss: 'மூடு',
      guest: 'விருந்தினர்',
    },
    errorBoundary: {
      title: 'டெலிமெட்ரி பணியிட மீட்பு',
      defaultMessage: 'எதிர்பாராத பயன்பாட்டுப் பிழை ஏற்பட்டது.',
      reloadButton: 'பணியிடத்தை மீண்டும் ஏற்று',
    },
  },
  es: {
    brandSubtitle: 'Diagnóstico de Gradiente MRI',
    nav: {
      overview: 'Resumen',
      live: 'Monitoreo en Vivo',
      trends: 'Tendencias Históricas',
      alerts: 'Centro de Alertas',
      settings: 'Calibración y Auditoría',
    },
    tabTitles: {
      overview: 'Resumen del Sistema',
      live: 'Telemetría y Diagnóstico en Vivo',
      trends: 'Tendencias de Degradación',
      alerts: 'Centro de Triaje de Alertas',
      settings: 'Calibración y Gobernanza',
    },
    sidebar: {
      monitoredScanners: 'Escáneres Monitoreados',
      sessionAccess: 'Acceso de Sesión',
      readOnlyPreview: 'Vista Previa de Solo Lectura',
      language: 'Idioma',
      closeNav: 'Cerrar menú de navegación',
      openNav: 'Abrir menú de navegación',
    },
    topbar: {
      activeScanner: 'Escáner MRI Activo',
      wsLive: 'WebSocket en Vivo · 20 kHz',
      wsReconnecting: 'Reconectando flujo…',
      wsPreview: 'Vista previa · Inicia sesión para WS en vivo',
      signIn: 'Iniciar sesión con Google',
      signInShort: 'Entrar',
      signingIn: 'Iniciando sesión…',
      lightMode: 'Cambiar a tema claro',
      darkMode: 'Cambiar a tema oscuro',
    },
    severity: {
      healthy: 'Saludable',
      early_degradation: 'Degradación Temprana',
      early_compact: 'Temprana',
      moderate: 'Moderada',
      critical: 'Crítica',
    },
    faultModes: {
      epoxies_delamination: 'Delaminación de Epoxi',
      turn_to_turn_short: 'Cortocircuito Entre Espiras',
      coolant_cavitation: 'Cavitación de Refrigerante',
      lorentz_fatigue: 'Fatiga de Lorentz',
      residual_drift: 'Deriva Residual',
      healthy: 'Línea Base Nominal',
    },
    guidance: {
      title: 'Guía Clínica',
      healthy: 'La vibración de la bobina coincide con la línea base saludable. Continúe con el escaneo clínico habitual.',
      early_degradation: 'Se detectó una leve deriva residual TCN-AE. Programe una revisión preventiva acústica y de refrigerante en la próxima ventana de mantenimiento.',
      moderate: 'Anomalía estructural o armónica sostenida. Limite secuencias EPI de alto slew y asigne una inspección de ingeniería clínica.',
      critical: 'Riesgo severo de degradación de bobina. Pause las imágenes no urgentes de alto gradiente y verifique montaje y refrigeración de inmediato.',
    },
    overview: {
      modelLabel: 'Modelo',
      inspectLive: 'Inspeccionar Ondas en Vivo',
      healthIndexTitle: 'Índice de Salud (EWMA)',
      activeMode: 'Modo activo',
      residualTitle: 'Residual de Reconstrucción TCN-AE',
      stageBoundsPrefix: 'Etapa 1 ≥',
      critPrefix: 'Crít ≥',
      peakAccelTitle: 'Aceleración Triaxial Pico',
      acousticLabel: 'Acústica',
      coolantAlertsTitle: 'ΔT Refrigerante y Alertas Abiertas',
      unacknowledgedSingular: 'alerta sin reconocer',
      unacknowledgedPlural: 'alertas sin reconocer',
      trajectoryTitle: 'Trayectoria de Índice de Salud (24 h)',
      trajectorySubtitle: 'Índice de integridad suavizado por EWMA frente a límites Etapa 1 y Crítico EVT',
      fullHistory: 'Historial completo',
      recentEventsTitle: 'Eventos Recientes de Degradación',
      openAlertCenter: 'Abrir Centro de Alertas',
      noAlertsMessage: 'No hay alertas de degradación registradas para esta bobina. Operando dentro del rango nominal de Lorentz.',
      fleetSummaryTitle: 'Resumen de Estado de Flota',
      colSeverity: 'Severidad',
      colFault: 'Firma de Falla',
      colAxis: 'Eje',
      colResidual: 'Residual',
      colSummary: 'Resumen',
      colStatus: 'Estado',
      statusAck: 'Reconocida',
      statusOpen: 'Abierta',
    },
    schematic: {
      title: 'Acoplamiento de Ejes de Lorentz',
      activePrefix: 'Activo',
      bore: 'Cavidad',
      xSaddle: 'Silla Eje X',
      ySaddle: 'Silla Eje Y',
      zSolenoid: 'Solenoide Eje Z',
      fbgStrain: 'Deformación Óptica FBG',
      coolantDelta: 'ΔT Refrigerante Colector',
      ariaPrefix: 'Esquema transversal de ejes de bobina de gradiente y sensores ópticos para',
    },
    live: {
      liveDspSuffix: 'DSP en Vivo',
      latentPrefix: 'Latente d²',
      tcnReconBtn: 'TCN-AE x̂',
      axisSuffix: '-Eje',
      pause: 'Pausar',
      resume: 'Reanudar',
      waveformTitle: 'Aceleración Triaxial y Reconstrucción TCN-AE',
      waveformSubtitle: 'Vibración en dominio temporal (m/s²) superpuesta con línea base causal dilatada',
      pointResidualLabel: 'Residual de Reconstrucción Puntual ||x_t − x̂_t||²',
      fftTitle: 'Densidad Espectral de Potencia Hann (0–10 kHz)',
      fftSubtitle: 'Rastrea armónicos EPI 600/1200 Hz vs. bandas 4.2 kHz delaminación y 6.9 kHz cavitación',
      rmsAxesLabel: 'RMS X / Y / Z',
      fbgStrainLabel: 'Deformación FBG',
      acousticLabel: 'Emisión Acústica',
      scorerBadgeProxy: 'Proxy Analítico TCN-AE',
      scorerBadgeOnnx: 'Runtime ONNX TCN-AE',
      faultSimTitle: 'Simulador de Inyección de Fallas',
      engineerUnlocked: 'Ingeniero / Admin desbloqueado',
      requiresEngineer: 'Requiere sesión de Ingeniero o Admin',
      degradationSignature: 'Firma de Degradación',
      targetAxis: 'Eje de Bobina Objetivo',
      faultIntensity: 'Intensidad de Falla',
      applyFault: 'Aplicar Estado de Falla',
      applying: 'Aplicando…',
      resetHealthy: 'Restablecer a Saludable',
      signInInjectError: 'Inicie sesión con una cuenta de Ingeniero o Admin para inyectar fallas.',
      restoredBaseline: 'Línea base saludable nominal restaurada.',
      activeSimPrefix: 'Simulación activa',
      benchmarkTitle: 'Analizador Benchmark de Ventana TCN-AE',
      benchmarkSubtitle: 'Verificación DSP sin estado',
      refBenchmarkLabel: 'Benchmark de Vibración de Referencia',
      customSamplesLabel: 'Muestras Personalizadas (separadas por coma, mín. 64 pts)',
      customSamplesPlaceholder: 'Dejar vacío para evaluar la ventana de referencia seleccionada…',
      loadSampleBtn: 'Cargar Muestra 128 pts',
      analyzeWindowBtn: 'Analizar Ventana de Señal',
      analyzing: 'Analizando…',
      residualOut: 'Residual',
      hiOut: 'IS',
      signInAnalyzeError: 'Inicie sesión con Google para ejecutar análisis autenticado en servidor.',
      minSamplesError: 'Proporcione al menos 64 muestras numéricas separadas por coma.',
      inspectWindowBtn: 'Inspeccionar ventana',
      hideWindowBtn: 'Ocultar ventana',
      analyzeCanonicalBtn: 'Analizar ventana canónica',
      downloadJsonBtn: 'Descargar JSON',
      canonicalWindowTitle: 'Ventana triaxial canónica (v1.0.0)',
      faultOptions: {
        healthy: 'Línea Base Saludable Nominal',
        epoxies_delamination: 'Delaminación de Resina Epoxi (4.2 kHz)',
        turn_to_turn_short: 'Cortocircuito Entre Espiras (2.4 / 4.8 kHz)',
        coolant_cavitation: 'Cavitación del Colector (6.9 kHz)',
        lorentz_fatigue: 'Fatiga por Fuerza de Lorentz',
        residual_drift: 'Deriva Residual de Banda Ancha',
      },
      axisOptions: {
        X: 'Bobina Silla Eje X',
        Y: 'Bobina Silla Eje Y',
        Z: 'Bobina Solenoide Eje Z',
        MULTI: 'Acoplado Multi-Eje',
      },
      presets: {
        nominal_epi: 'Secuencia EPI 3.0T Nominal (Línea Base Saludable)',
        nasa_ims_bearing: 'Ventana de Degradación NASA IMS 20 kHz',
        unsw_rtf_stage2: 'Armónico Etapa 2 UNSW Run-to-Failure',
        hust_delamination: 'Impulso de Delaminación Estructural HUST',
      },
    },
    trends: {
      titlePrefix: 'Análisis Longitudinal de Degradación',
      subtitle: 'Progresión del Índice de Salud hasta fallo, deriva RMS y capturas guardadas',
      saveSnapshot: 'Guardar Captura',
      saving: 'Guardando…',
      exportCsv: 'Exportar CSV',
      healthCurveTitle: 'Curva de Índice de Salud',
      healthCurveSubtitle: 'Índice normalizado de salud de bobina (1.00 = colector nominal saludable)',
      residualCompareTitle: 'Residual EWMA vs. Aceleración RMS',
      snapshotsTitle: 'Capturas de Diagnóstico en Firestore',
      emptySignedIn: 'Aún no hay capturas manuales para esta bobina. Haga clic en "Guardar Captura" para almacenar la lectura actual.',
      emptySignedOut: 'Inicie sesión con Google para ver y guardar capturas históricas de diagnóstico.',
      signInSnapshotError: 'Inicie sesión como Ingeniero o Admin para guardar capturas.',
      snapshotSaved: 'Captura de diagnóstico guardada en Firestore.',
      colRecordedAt: 'Registrado en',
      colHealthIndex: 'Índice Salud',
      colResidual: 'Residual',
      colRms: 'RMS X / Y / Z',
      colFbg: 'Deform. FBG',
      colCoolant: 'ΔT Refrig.',
      loadMore: 'Cargar más',
    },
    alerts: {
      title: 'Centro de Triaje de Alertas',
      subtitle: 'Revisión de ingeniería clínica y reconocimiento auditable de anomalías de bobina',
      searchPlaceholder: 'Buscar escáner, modo de falla o notas…',
      filterLabel: 'Filtrar alertas',
      exportCsv: 'Exportar Alertas CSV',
      filters: {
        all: 'Todas',
        open: 'Sin reconocer',
        critical: 'Críticas',
        moderate: 'Moderadas',
        early_degradation: 'Tempranas',
        acknowledged: 'Resueltas',
      },
      emptyFiltered: 'Ninguna alerta coincide con los criterios de filtro seleccionados.',
      residualLabel: 'Residual',
      hiLabel: 'IS',
      resolutionNote: 'Nota de resolución',
      acknowledged: 'Reconocida',
      acknowledgeBtn: 'Reconocer',
      cancelBtn: 'Cancelar',
      notePlaceholder: 'Ingrese nota de inspección o acción correctiva realizada…',
      noteAriaLabel: 'Nota de inspección de ingeniería',
      confirmAck: 'Confirmar Reconocimiento',
      saving: 'Guardando…',
      signInAckError: 'Inicie sesión con una cuenta de Ingeniero o Admin para reconocer alertas.',
      viewerNotice: 'Vista de solo lectura: se requiere rol de Ingeniero o Admin para reconocer alertas clínicas.',
    },
    settings: {
      title: 'Umbrales de Calibración y Gobernanza',
      subtitle: 'Configure límites progresivos TCN-AE, gestione permisos RBAC y revise registros de auditoría inmutables',
      thresholdsTitle: 'Umbrales de Severidad',
      earlyLabel: 'Etapa 1 Temprana (95º)',
      moderateLabel: 'Etapa 2 Moderada (99º)',
      criticalLabel: 'Etapa 3 Crítica (EVT)',
      lambdaLabel: 'Suavizado EWMA λ (0.05 – 0.50)',
      windowLabel: 'Tamaño Ventana TCN-AE',
      saveThresholds: 'Guardar y Sincronizar Umbrales',
      saving: 'Guardando…',
      savedSuccess: 'Umbrales calibrados guardados en Firestore y sincronizados con el motor DSP.',
      signInCalibrateError: 'Inicie sesión como Ingeniero o Admin para guardar cambios de umbral.',
      rbacTitle: 'Control de Acceso Basado en Roles (RBAC)',
      yourRolePrefix: 'Tu rol',
      rbacRestrictedInfo: 'La asignación de roles del equipo está restringida a cuentas Admin verificadas.',
      rbacMatrixInfo: 'Visores consultan telemetría; Ingenieros reconocen alertas y calibran umbrales; Admins gestionan permisos.',
      noUsersLoaded: 'Aún no hay perfiles de usuario registrados cargados.',
      selfRoleDisabledTitle: 'No puede modificar su propio rol de Admin',
      selfDemoteError: 'Los administradores no pueden modificar ni degradar su propio rol.',
      roleUpdatedMsg: 'Reclamo personalizado y rol de usuario actualizados.',
      roles: {
        viewer: 'Visor',
        engineer: 'Ingeniero',
        admin: 'Admin',
      },
      auditTitle: 'Registro de Auditoría de Ingeniería y Seguridad',
      auditSearchPlaceholder: 'Filtrar registros de auditoría…',
      colTime: 'Marca de Tiempo',
      colActor: 'Actor',
      colAction: 'Acción',
      colTarget: 'Objetivo',
      colSummary: 'Resumen',
      noAuditLogs: 'No se encontraron registros de auditoría coincidentes.',
    },
    charts: {
      stage1Limit: 'Etapa 1 (0.75)',
      criticalLimit: 'Crítico (0.50)',
      healthIndex: 'Índice de Salud',
      xAxisSeries: 'Eje X (m/s²)',
      yAxisSeries: 'Eje Y (m/s²)',
      zAxisSeries: 'Eje Z (m/s²)',
      tcnReconSeries: 'Recon TCN-AE',
      pointResidualSeries: 'Residual Puntual ||x-x̂||²',
      livePsdSeries: 'PSD en Vivo (dB)',
      healthyBaselineSeries: 'Base Saludable (dB)',
      ewmaResidualSeries: 'Residual EWMA',
      rmsAccelSeries: 'Acel. RMS (m/s²)',
    },
    common: {
      dismiss: 'Cerrar',
      guest: 'Invitado',
    },
    errorBoundary: {
      title: 'Recuperación del Área de Telemetría',
      defaultMessage: 'Ocurrió un error inesperado en la aplicación.',
      reloadButton: 'Recargar Área de Trabajo',
    },
  },
};
