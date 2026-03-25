import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://eiczyuyfstibqblybkxa.supabase.co"
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVpY3p5dXlmc3RpYnFibHlia3hhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQzNjU0MjEsImV4cCI6MjA4OTk0MTQyMX0.cMimj_2RaluSpLCOrRIpMxr4hcNzP1PpVY54PvZcNdk"

export const supabase = createClient(supabaseUrl, supabaseKey)