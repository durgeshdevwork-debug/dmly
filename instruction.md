email verification


as signup user send verification email 


User signs up with email/password
         ↓
Better Auth creates user account
         ↓
If sendOnSignUp: true → Triggers sendVerificationEmail function
         ↓
Your email service sends verification email with URL
         ↓
User clicks verification link
         ↓
Better Auth verifies token & marks email as verified
         ↓
User redirected to callbackURL