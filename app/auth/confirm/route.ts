import { type EmailOtpType } from '@supabase/supabase-js';
import { type NextRequest, NextResponse } from 'next/server';

import { createClient } from '@/utils/supabase/server';


export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = '/';

  
  const redirectTo = request.nextUrl.clone();
  redirectTo.pathname = next;
  redirectTo.searchParams.delete('token_hash');
  redirectTo.searchParams.delete('type');

  if (token_hash && type) {
    const supabase = createClient();

    
    const { error: otpError, data: otpData } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });

    //If OTP is verified, create a new student in the 'students' table
    if (!otpError) {
      const user = otpData?.user;
      
      if (user) {
        const userid = user.id;

        const { data: student, error: studentError } = await supabase
          .from('students')
          .select('*')
          .eq('id', userid)
          .single();

        if (studentError) {
          console.error('Error fetching student:', studentError.message);
        }

        if (!student) {
          const { error: insertError } = await supabase
            .from('students')
            .insert({
              id: userid,
              created_at: new Date(),
              role: 'user', // Set the role to 'user' by default
            });

          if (insertError) {
            console.error('Error inserting student:', insertError.message);
            redirectTo.pathname = '/error';
            return NextResponse.redirect(redirectTo); // Redirect to error page if student creation fails
          }

          console.log('Student created successfully');
        }
        
        redirectTo.searchParams.delete('next');
        return NextResponse.redirect(redirectTo);
      }
    } else {
      console.error('Error verifying OTP:', otpError.message);
    }
  }

  // return the user to an error page with some instructions
  redirectTo.pathname = '/error';
  return NextResponse.redirect(redirectTo);
}
