import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
i18n.use(initReactI18next).init({
  resources: {
    en: { translation: {
      dashboard:'Overview', complaints:'Complaints', analytics:'AI Analysis', interventions:'Interventions', reports:'Reports', settings:'Security & Settings',
      welcome:'Good evening', subtitle:'A clearer view of recurring public-service issues.', total:'Total grievances', open:'Awaiting action', reviewed:'Repeat candidates', completed:'Interventions completed',
      recent:'Recent grievances', activity:'Complaint trend', byCategory:'Grievances by category', map:'Geospatial overview', synthetic:'Synthetic demonstration data',
      register:'Register grievance', subject:'Subject', description:'Description', category:'Category', department:'Department', district:'District', language:'Language',
      submit:'Submit grievance', search:'Search grievances', all:'All', pending:'Pending review', approved:'Approved', rejected:'Not approved',
      login:'Sign in', username:'Username', password:'Password', mfa:'Authenticator code (if enabled)', signout:'Sign out', noData:'No records available yet',
      human:'Human review required', export:'Export CSV', create:'Create intervention', action:'Intervention action', outcome:'Outcome',
      proposal:'Recommendation', rationale:'Rationale', approve:'Approve', reject:'Reject', enableMfa:'Set up MFA', verify:'Verify code', demo:'DEMO ENVIRONMENT'
    }},
    hi: { translation: {
      dashboard:'डैशबोर्ड', complaints:'शिकायतें', analytics:'AI विश्लेषण', interventions:'हस्तक्षेप', reports:'रिपोर्ट', settings:'सुरक्षा और सेटिंग',
      welcome:'नमस्कार', subtitle:'बार-बार आने वाली जनसेवा समस्याओं की स्पष्ट जानकारी।', total:'कुल शिकायतें', open:'कार्रवाई लंबित', reviewed:'दोहराव के संभावित मामले', completed:'पूरे किए गए हस्तक्षेप',
      recent:'हाल की शिकायतें', activity:'शिकायतों का रुझान', byCategory:'श्रेणी के अनुसार शिकायतें', map:'भौगोलिक अवलोकन', synthetic:'काल्पनिक प्रदर्शन डेटा',
      register:'नई शिकायत दर्ज करें', subject:'विषय', description:'विवरण', category:'श्रेणी', department:'विभाग', district:'जिला', language:'भाषा',
      submit:'शिकायत जमा करें', search:'शिकायत खोजें', all:'सभी', pending:'समीक्षा लंबित', approved:'स्वीकृत', rejected:'स्वीकृत नहीं',
      login:'साइन इन', username:'उपयोगकर्ता नाम', password:'पासवर्ड', mfa:'ऑथेंटिकेटर कोड (यदि सक्षम)', signout:'साइन आउट', noData:'अभी कोई रिकॉर्ड उपलब्ध नहीं',
      human:'मानवीय समीक्षा आवश्यक', export:'CSV डाउनलोड', create:'हस्तक्षेप दर्ज करें', action:'हस्तक्षेप की कार्रवाई', outcome:'परिणाम',
      proposal:'सिफारिश', rationale:'कारण', approve:'स्वीकृत करें', reject:'अस्वीकृत करें', enableMfa:'MFA सेटअप', verify:'कोड सत्यापित करें', demo:'डेमो वातावरण'
    }}
  },
  lng: 'en', fallbackLng: 'en', interpolation: { escapeValue: false }
})
export default i18n
