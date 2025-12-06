#!/bin/bash

# List of files to fix
files=(
  "app/log-it/page.jsx"
  "app/measurements/page.jsx" 
  "app/plans/page.jsx"
  "app/settings/page.jsx"
  "app/workouts/[id]/edit/page.jsx"
  "app/workouts/[id]/page.jsx"
)

# Fix each file
for file in "${files[@]}"; do
  if [ -f "$file" ]; then
    # Add .jsx to ProtectedRoute imports
    sed -i "s/from ['\"]@\/components\/ProtectedRoute['\"]/from '@\/components\/ProtectedRoute.jsx'/g" "$file"
    # Add .jsx to AuthProvider imports  
    sed -i "s/from ['\"]@\/components\/AuthProvider['\"]/from '@\/components\/AuthProvider.jsx'/g" "$file"
    # Add .jsx to WorkoutForm imports
    sed -i "s/from ['\"]@\/components\/WorkoutForm['\"]/from '@\/components\/WorkoutForm.jsx'/g" "$file"
    # Add .jsx to ImageUpload imports
    sed -i "s/from ['\"]@\/components\/ImageUpload['\"]/from '@\/components\/ImageUpload.jsx'/g" "$file"
    echo "Fixed: $file"
  else
    echo "File not found: $file"
  fi
done
