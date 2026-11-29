import LegalPage from './LegalPage';

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" label="Privacy">
      <section>
        <h2>Introduction</h2>
        <p>At Axis, we recognise that the information entrusted to us deserves care and consideration. This Privacy Policy explains the categories of information we handle in connection with the Axis applications, website and related services, the purposes for which that information is used, and the choices and rights that may be available to you.</p>
        <p>This policy applies when you create or use an Axis account, access the service through a supported device, visit our website or communicate with us. We encourage you to read it alongside our <a href="/terms">Terms and Conditions</a>. If you have questions about this policy or wish to make a privacy-related request, please contact us at <a href="mailto:hey@tryaxis.io">hey@tryaxis.io</a>.</p>
      </section>
      <section>
        <h2>The nature of the service</h2>
        <p>Axis provides an interface through which you can organise, browse and play media made available through a server you choose to connect. Axis does not own or provide that server; it is separate from the Axis service. Axis does not host, store or supply movies, shows or other video content. Your use of the service may involve communication between your devices, your chosen server and the service providers described below.</p>
        <p>We do not sell your personal information, serve advertising or track you across other companies’ applications and websites. The Axis applications do not access your camera, microphone, contacts, photos or location.</p>
      </section>
      <section>
        <h2>Information associated with your account</h2>
        <p>When you establish an account, we handle your email address and sign-in details. This information enables us to identify your account, provide access to the service and communicate with you about matters relating to your account.</p>
        <p>We also retain the information you choose to associate with your profiles. This may include profile names and avatars, together with preferences such as your home layout, subtitle style and language settings. These details allow us to preserve the experience you have configured when you return to Axis or use it on another device.</p>
      </section>
      <section>
        <h2>Your library and viewing activity</h2>
        <p>To maintain your library and make your experience available across your devices, we handle information concerning the selections and activity associated with your profiles. This includes your watchlist, custom lists, favourites and titles you have chosen to follow, as well as viewing history and playback progress.</p>
        <p>This information supports features such as continuing a title from the point at which you last stopped watching. The information associated with a profile reflects your use of that profile and the choices you make within the service.</p>
      </section>
      <section>
        <h2>Server and device information</h2>
        <p>To enable your devices to connect to your chosen server, we store the server address, username and password with your profile. While you watch, the application also communicates playback progress to that server. Your server receives the playback requests made through the application and the progress reported to it.</p>
        <p>We also handle a randomly generated identifier for each device, together with the device type and app version. We use this information to maintain sessions and manage the number of streams playing simultaneously. The device identifier is not an advertising identifier.</p>
      </section>
      <section>
        <h2>Subscriptions and communications</h2>
        <p>If you subscribe to a paid plan, we handle information about your plan and subscription status so that we can administer your access to the service. Payments are handled by the relevant payment provider. Axis does not receive your full card number.</p>
        <p>If you contact us by email or through a support channel, we handle the contents of your correspondence and the contact details you provide. We use this information to understand your enquiry, respond to your request and assist with matters relating to the service.</p>
      </section>
      <section>
        <h2>How we use information</h2>
        <p>We use the information described in this policy to provide, operate and maintain Axis. In particular, it allows us to authenticate your account, connect your devices, preserve your profiles and preferences, synchronise your library and playback progress, administer subscriptions and respond to your communications.</p>
        <p>We also use information as necessary to identify and resolve technical issues and to help protect the security of the service. The information we handle will depend on the features you use and the interactions you have with Axis.</p>
      </section>
      <section>
        <h2>Service providers</h2>
        <p>We rely on other companies for certain services that support the operation of Axis. Supabase hosts our accounts and database. The Movie Database, or TMDB, provides artwork and information about titles, including details displayed when you browse the service. When you view a title, the application requests the relevant details from TMDB; your Axis account details are not sent with that request.</p>
        <p>We also rely on image delivery services for poster artwork and badges. Stripe, Apple, Google and our subscription provider may support payments and subscriptions, as applicable to the way you use or purchase the service. These providers may have their own privacy policies governing their respective services.</p>
      </section>
      <section>
        <h2>Retention and deletion</h2>
        <p>We retain your information while your account remains open. When you delete a profile, its library and playback progress are removed. You may also ask us to delete your account and its associated data by contacting us at <a href="mailto:hey@tryaxis.io">hey@tryaxis.io</a>.</p>
        <p>Following an account deletion request, we delete the account and its data, except for information we are required to retain for legal or billing purposes. Any such retention is limited to the information required for those purposes.</p>
      </section>
      <section>
        <h2>Your choices and rights</h2>
        <p>You may view and update your profile information and library within Axis. You may also contact us to request a copy of your information, ask us to correct it or request the deletion of your account.</p>
        <p>Depending on where you live, applicable law may give you additional rights in relation to your personal information. You may also be entitled to lodge a complaint with your local data protection authority. To make a request or ask about the rights available to you, please write to <a href="mailto:hey@tryaxis.io">hey@tryaxis.io</a>.</p>
      </section>
      <section>
        <h2>Children’s privacy</h2>
        <p>Axis is not directed to children under the age of 13, and we do not knowingly collect their personal information. Account holders may establish restricted profiles within their accounts. Questions concerning a child’s information may be directed to <a href="mailto:hey@tryaxis.io">hey@tryaxis.io</a>.</p>
      </section>
      <section>
        <h2>Security</h2>
        <p>Connections to Axis are encrypted. Nevertheless, no method of transmission or storage can be guaranteed to be completely secure. We encourage you to protect your account by using a strong, unique password and keeping your sign-in details confidential.</p>
      </section>
      <section>
        <h2>Changes to this policy</h2>
        <p>We may revise this Privacy Policy from time to time. When we make changes, we will update the date displayed at the beginning of the policy. If a change is significant, we will notify you in the app.</p>
        <p>We encourage you to review this page periodically so that you remain informed about how Axis handles your information.</p>
      </section>
      <section>
        <h2>Contact us</h2>
        <p>If you have a question, concern or request concerning this Privacy Policy or your personal information, please contact us at <a href="mailto:hey@tryaxis.io">hey@tryaxis.io</a>.</p>
      </section>
    </LegalPage>
  );
}
