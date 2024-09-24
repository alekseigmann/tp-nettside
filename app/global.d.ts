import { Database as DB } from '@/lib/database.types';

type Student = DB['public']['Tables']['students']['rows'];
type Companies = DB['public']['Tables']['companies']['rows'];
type JobAds = DB['public']['Tables']['jobads']['rows'];
type Events = DB['public']['Tables']['events']['rows'];
