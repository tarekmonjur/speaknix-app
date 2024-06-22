import { StackScreenProps } from '@react-navigation/stack';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import GradientView from '../../components/common/GradientView';
import Header from '../../components/common/Header';
import { RootStackParamList } from '../../types';

type TermsScreenRouteProp = StackScreenProps<RootStackParamList, 'Terms'>;

const TermsScreen: React.FC<TermsScreenRouteProp> = ({ navigation }): React.JSX.Element => {
  return (
    <GradientView>
      <Header title="Terms of Service" variant='stack' navigation={navigation} />
      <Text style={[styles.textColor, {paddingBottom: 20}]}>
        Welcome to Speaknix! Before you dive into our platform and utilize the myriad of services we offer at https://www.speaknix.com ("Website") and other Speaknix-related sites, applications, communications, and services ("Services"), please take a moment to carefully review these Terms of Service (“Terms”, “ToS”). These Terms govern your access to and use of our Services and are a binding legal agreement between you and Speaknix, Inc. (“Speaknix”, “Us”, “We”, or “Our”).
      </Text>
      <ScrollView>
        {/* 1.1 */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Acceptance of Terms</Text>
          <Text style={styles.sectionText}>1.1. By accessing or using our Services, you acknowledge that you have read, understood, and agree to be bound by these Terms. If you do not agree with any part of these Terms, you must not access or use our Services.</Text>
          <Text style={styles.sectionText}>You confirm that: (a) you meet the “Minimum Age” requirement (specified below); (b) you will maintain only one account per Service, registered under your true identity; and (c) you are not prohibited by Speaknix from using the Services. Creating accounts with false information or maintaining multiple/duplicate accounts is a breach of these Terms.</Text>
          <Text style={styles.sectionText}>“Minimum Age” refers to being at least 16 years of age. However, if local laws stipulate a higher age for Speaknix to lawfully provide the Services to you without parental consent (including processing your personal information), then that higher age applies.</Text>
        </View>
        {/* 1.2 */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>External Links</Text>
          <Text style={styles.sectionText}>Our Services may feature links to third-party websites or services not owned or controlled by Speaknix. We are not responsible for the content, privacy policies, or practices of any third-party websites or services. We disclaim all liability arising from your use of or reliance on any third-party websites or services.</Text>
        </View>
        {/* 1.3 */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Account Termination</Text>
          <Text style={styles.sectionText}>We may terminate or suspend your access to our Services without notice or liability for any breach of these Terms. Upon termination, your right to use the Services will cease immediately. You may terminate your account by discontinuing use of the Services.</Text>
        </View>
        {/* 1.4 */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Modifications to Terms</Text>
          <Text style={styles.sectionText}>We reserve the right to modify these Terms at any time. We will provide notice of material changes at least 30 days in advance. By continuing to access or use our Services after revisions become effective, you agree to be bound by the updated Terms. If you do not agree to the new terms, you must stop using the Services.</Text>
        </View>
        {/* 2.0 */}
        <View style={styles.section}>
          <Text style={styles.sectionHeader}>User Obligations</Text>
          <Text style={styles.subHeader}>Account Integrity</Text>
          <Text style={styles.sectionText}>When creating an account, you must provide accurate and up-to-date information. Failing to do so constitutes a breach of these Terms. You are responsible for safeguarding your password and any activities under your account. Notify us immediately upon discovering unauthorized use of your account.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subHeader}>Payments and Subscriptions</Text>
          <Text style={styles.sectionText}>By purchasing any of our paid Services ("Subscription"), you agree to pay the applicable fees and taxes. Your purchase may be subject to exchange rates or location-based price differences.</Text>
          <Text style={styles.sectionText}>If you have a Subscription, your payment method will be charged at the start or end of each period. Cancel before the renewal date to avoid further charges. Taxes are calculated based on the billing information provided at the time of purchase</Text>
        </View>

        {/* 2.3 */}
        <View style={styles.section}>
        <Text style={styles.sectionHeader}>Cancellation and Refunds</Text>
          <Text style={styles.sectionText}>You may cancel your Subscription at any time. Upon cancellation, you'll retain access until the end of the billing period. No refunds will be provided for any Subscription once 24 hours have passed from payment confirmation. Speaknix is not liable for bank charges or overdrafts; resolution of such issues must be handled directly with your bank.</Text>
          <Text style={styles.sectionText}>If you update your Subscription, the new Subscription terms will replace the existing ones immediately upon payment confirmation.</Text>
          <Text style={styles.sectionText}>By using Speaknix's Services, you acknowledge that you have read, understood, and agreed to these Terms. Welcome to Speaknix, and we look forward to serving you!</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Rights & Limits</Text>
          <Text style={styles.subHeader}>License to Use Speaknix Services</Text>
          <Text style={styles.sectionText}>Your ownership of the content and information you submit to Speaknix Services remains with you. By using our Services, you grant Speaknix and our affiliates a non-exclusive license to:</Text>
          <Text style={styles.sectionText}>- Utilize, replicate, modify, distribute, publish, and process the content and information you provide through our Services and those of third parties, without any further consent, notice, or compensation. This license has the following limitations:</Text>
          <Text style={styles.sectionText}>The license is intended solely for the operation, enhancement, development, promotion, and improvement of Speaknix Services, including the research and creation of new ones. It allows us to share your content and information with third-party service providers who are contractually involved in delivering Speaknix Services, solely for service provision and not for data storage.</Text>
          <Text style={styles.sectionText}>You can terminate this license for particular content by removing it from Speaknix Services or by closing your account. However, this does not apply to instances where the content has been shared with others within the Services and they have copied or stored it, and to the time required to remove it from backups and other systems.</Text>
          <Text style={styles.sectionText}>While we may alter the format of your content (such as translating, resizing, or removing metadata), we will not change the meaning of your expression.</Text>
          <Text style={styles.sectionText}>Since you retain ownership of your content, you are free to share it with others, including under Creative Commons licenses.</Text>
          <Text style={styles.sectionText}>By providing suggestions or feedback about our Services, you permit Speaknix to use and share this information freely without compensation.</Text>
          <Text style={styles.sectionText}>You commit to submitting content that is lawful and does not infringe on anyone's rights, including intellectual property rights, and that your profile information will be accurate.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subHeader}>Service Availability</Text>
          <Text style={styles.sectionText}>During your subscription term, Speaknix will maintain the functionality of the Services. While we may modify, pause, or stop our Services, this won't affect current subscriptions, and we will continue to deliver consistent service until the end of your subscription period. Speaknix endeavors to provide you with uninterrupted Services.</Text>
          <Text style={styles.sectionText}>Speaknix is not a content storage service, and we do not guarantee the storage or display of any information and content you post. We are not obligated to keep, maintain, or provide copies of any content or information you or others submit, except as mandated by law and as stated in our Privacy Policy.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subHeader}>Limits</Text>
          <Text style={styles.sectionText}>Speaknix reserves the right to limit, suspend, or terminate your account if you breach this User Agreement, the law, or misuse our Services.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subHeader}>Intellectual Property Rights</Text>
          <Text style={styles.sectionText}>Speaknix retains all intellectual property rights related to the Services. Any trademarks and logos associated with the Services belong to their respective owners.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subHeader}> Usage, Commercial, and Resale Rights</Text>
          <Text style={styles.sectionText}>During your subscription, you are permitted to use our Services within the scope allowed by your subscription, unless otherwise stated. These rights are contingent upon your adherence to this agreement and any additional terms provided by Speaknix.</Text>
          <Text style={styles.sectionText}>"Commercial" usage refers to any monetized or business-related applications, such as videos, audiobooks, advertising, promotions, blogging, and product integration.</Text>
          <Text style={styles.sectionText}>Commercial rights exclude reselling or white labeling Speaknix Services for further distribution or licensing to third parties.</Text>
          <Text style={styles.sectionText}>If you wish to white label our Services for your clients, please contact us directly.</Text>
          <Text style={styles.sectionText}>Certain use cases necessitate separate authorization for resale rights, which are not included in any subscription. These include web and mobile applications that emulate or provide access to Speaknix Studio or API functionalities for third-party resale.</Text>
          <Text style={styles.sectionText}>Illegal, immoral, or defamatory purposes are prohibited in the use of our Services.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Custom Voice Cloning</Text>
          <Text style={styles.sectionText}>Speaknix offers Voice Designing (Cloning) Services, enabling you to synthesize voice recordings resembling a Speaker by typing new words (“Cloned Voice”). A “Speaker” is an individual who has granted necessary licenses, rights, consents, and permissions for the use of their voice recordings to train the Cloning AI and to synthesize speech.</Text>
          <Text style={styles.sectionText}>By submitting files or recordings to our Services (“Submitted Files”), you confirm that:</Text>
          <Text style={styles.sectionText}>- You own the Submitted Files or have the required licenses, rights, consents, and permissions to use them within our Services, including Voice Designing (Cloning).</Text>
          <Text style={styles.sectionText}>- You have obtained consent from every identifiable individual in your Submitted Files for the use of their name or likeness within our Services, including Voice Designing (Cloning).</Text>
          <Text style={styles.sectionText}>- You bear sole responsibility for any content generated using Submitted Files you do not own or lack permission to use.</Text>
          <Text style={styles.sectionText}></Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>US Specific</Text>
          <Text style={styles.sectionText}>For US residents: If you believe that material on our Services infringes upon your Intellectual Property Rights, please notify us at contact@speaknix.com. Provide the following in your notification:</Text>
          <Text style={styles.sectionText}>- A signature of the person authorized to act on behalf of the Copyright owner.</Text>
          <Text style={styles.sectionText}>- Identification of the copyrighted work or works claimed to have been infringed.</Text>
          <Text style={styles.sectionText}>- Identification of the infringing material and information sufficient to locate it.</Text>
          <Text style={styles.sectionText}>- Your contact information.</Text>
          <Text style={styles.sectionText}>- A statement of good faith belief that the use of the material is unauthorized.</Text>
          <Text style={styles.sectionText}>- A statement that the information provided is accurate, and under penalty of perjury, that you are authorized to act on behalf of the owner of the Copyrighted work.</Text>
          <Text style={styles.sectionText}>By using Speaknix's Custom Voice Designing (Cloning) Services, you grant permission to Speaknix and its affiliates to use the data you provided for research and development purposes. Any data, including sensitive personal information, will not be shared with third parties unless for research and enhancement of Speaknix's technology and Services.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Disclaimer and Limit of Liability</Text>
          <Text style={styles.subHeader}>No Warranty</Text>
          <Text style={styles.sectionText}>Speaknix and its affiliates provide no assurances or guarantees regarding the Services, including any claims that the Services will be uninterrupted or error-free. The Services are offered on an "AS IS" and "AS AVAILABLE" basis. To the maximum extent permitted by applicable law, Speaknix and its affiliates disclaim all implied or statutory warranties, including any warranties of title, data accuracy, non-infringement, merchantability, or fitness for a particular purpose.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.subHeader}>Limitations on Liability</Text>
          <Text style={styles.sectionText}>Speaknix shall not be liable for any indirect, incidental, special, punitive, or consequential damages, or any loss of revenue, profits, data, or data use, resulting from your use or inability to use the Services.</Text>
          <Text style={styles.sectionText}>Speaknix's maximum aggregate liability for any damages arising from or related to this agreement, the Services, or your Subscription, whether in contract, tort, or otherwise, shall not exceed the total amount paid to Speaknix for the Services during the three (3) month period immediately preceding the event that gave rise to the claim, less any refunds or credits received by you from Speaknix under such Subscription.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Governing Law</Text>
          <Text style={styles.sectionText}>These Terms are governed by and construed in accordance with the laws of Delaware, United States, without regard to its conflict of law provisions.</Text>
          <Text style={styles.sectionText}>Our failure to enforce any right or provision in these Terms will not be deemed a waiver of those rights. If any provision of these Terms is held invalid or unenforceable by a court, the remaining provisions will remain in effect. These Terms constitute the entire agreement between us regarding our Services, superseding any prior agreements regarding the Services.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>General Terms</Text>
          <Text style={styles.sectionText}>If any part of these Terms is deemed unenforceable, both parties agree that the court should modify the terms to make that part enforceable while maintaining its intent. If the court cannot do so, both parties agree to ask the court to remove the unenforceable part and still enforce the rest of these Terms.</Text>
          <Text style={styles.sectionText}>These Terms (including any additional terms provided by us when you engage with a feature of the Services) represent the entire agreement between us regarding the Services and supersede all prior agreements for the Services.</Text>
          <Text style={styles.sectionText}>Failure by Speaknix to enforce a breach of these Terms does not waive our right to enforce these Terms. You may not assign or transfer your membership or use of Services without our consent. However, Speaknix may assign these Terms and our Agreement with you to its affiliates or a buyer without your consent. There are no third-party beneficiaries to these Terms.</Text>
          <Text style={styles.sectionText}>The only way to provide us with legal notice is through contact@speaknix.com.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>“Dos and Don'ts”</Text>
          <Text style={styles.subHeader}>Dos</Text>
          <Text style={styles.sectionText}>You agree to:</Text>
          <Text style={styles.sectionText}>Comply with all applicable laws, including privacy, intellectual property, anti-spam, export control, tax laws, and regulatory requirements;</Text>
          <Text style={styles.sectionText}>Provide accurate information to us and update it as necessary;</Text>
          <Text style={styles.sectionText}>Use your real name on your profile;</Text>
          <Text style={styles.sectionText}>Use the Services professionally; and Adhere to the Terms of Service.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Don'ts</Text>
          <Text style={styles.subHeader}>You agree not to:</Text>
          <Text style={styles.sectionText}>Create false identities on Speaknix, misrepresent your identity, create a profile for anyone other than yourself, or use another's account;</Text>
          <Text style={styles.sectionText}>Develop or use software, devices, scripts, or any means to scrape the Services or copy profiles and other data;</Text>
          <Text style={styles.sectionText}>Bypass any security feature or access controls of the Service;</Text>
          <Text style={styles.sectionText}>Distribute information obtained from the Services without Speaknix's consent;</Text>
          <Text style={styles.sectionText}>Disclose information without the necessary consent (such as confidential information);</Text>
          <Text style={styles.sectionText}>Infringe on others' intellectual property rights;</Text>
          <Text style={styles.sectionText}>Post harmful, illegal, or offensive material;</Text>
          <Text style={styles.sectionText}>Use bots or automated methods to access the Services;</Text>
          <Text style={styles.sectionText}>Harass or cause discomfort to other users;</Text>
          <Text style={styles.sectionText}>Publish material that is unlawful, obscene, defamatory, or inappropriate;</Text>
          <Text style={styles.sectionText}>Send spam, unsolicited communications, or pyramid schemes;</Text>
          <Text style={styles.sectionText}>Collect users' information without their consent;</Text>
          <Text style={styles.sectionText}>Monitor the Services for competitive purposes;</Text>
          <Text style={styles.sectionText}>Engage in framing, mirroring, or simulating the appearance of the Services;</Text>
          <Text style={styles.sectionText}>Interfere with the operation of the Services or overload them.</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionHeader}>Contact Us</Text>
          <Text style={styles.subHeader}>For inquiries, please contact us at contact@speaknix.com.</Text>
        </View>
        <View style={styles.section}></View>
      </ScrollView>
    </GradientView>
  );
};

const styles = StyleSheet.create({
  textColor: {
    color: 'lightgray',
  },
  section: {
    flex: 1,
    gap: 10,
    marginTop: 20,
    marginBottom: 5,
  },
  sectionHeader: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  subHeader: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },
  sectionText: {
    color: 'lightgray',
    fontSize: 13,
  },
});

export default TermsScreen;
