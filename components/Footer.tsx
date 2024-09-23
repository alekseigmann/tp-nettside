import React from "react";
import InstagramIcon from '@mui/icons-material/Instagram';
import FacebookIcon from '@mui/icons-material/Facebook';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import EmailIcon from '@mui/icons-material/Email';
import PhoneIcon from '@mui/icons-material/Phone';
import BusinessIcon from '@mui/icons-material/Business';

export const Footer = () => {
    return(
        <footer className='bg-tpBlue flex flex-row h-64 text-white bottom-0'>
            <div className='flex flex-col w-1/3 pl-10 pt-10'>
                <p className='text-2xl font-semibold'>Teknologiporten</p>
                <p className='pt-2 text-md font-light'>NTNUs ledende bedriftskontakt for multidisiplinære selskaper.</p>
                <span className='pt-4 space-x-2'>
                    <FacebookIcon 
                        className='cursor-pointer'
                        sx={{fontSize: '33px', 
                            color: 'lightGrey', 
                            '&:hover': { color: 'white', transition: 'color 0.3s ease-in-out' 
                        }}}/>
                    <InstagramIcon 
                        className='cursor-pointer'
                        sx={{fontSize: '33px', 
                            color: 'lightGrey', 
                            '&:hover': { color: 'white', transition: 'color 0.3s ease-in-out' 
                        }}}/>
                    <LinkedInIcon 
                        className='cursor-pointer'
                        sx={{fontSize: '33px', 
                            color: 'lightGrey', 
                            '&:hover': { color: 'white', transition: 'color 0.3s ease-in-out' 
                        }}}/>
                </span>
            </div>
            <div className='flex flex-col w-1/3 items-center justify-center text-sm'>
                <img className='h-24 w-auto pb-2' src="/logo/teknologiporten.png" alt="logo"/>
                <p>&copy; 2024 Teknologiporten</p>
            </div>
            <div className='flex flex-col w-1/3 pt-10 pl-16 space-y-3.5 text-sm font-light'>
                <span className='flex flex-row space-x-1'>
                    <EmailIcon/>
                    <p>post@teknologiporten.no</p>
                </span>
                <span className='flex flex-row space-x-1'>
                    <BusinessIcon/>
                    <p>Sentralbygg 1 NTNU Gløshaugen 7034 Trondheim</p>
                </span>
                <span className='flex flex-row space-x-1'>
                    <PhoneIcon/>
                    <p>+47 95 72 95 96</p>
                </span>
            </div>
        </footer>
    )
}