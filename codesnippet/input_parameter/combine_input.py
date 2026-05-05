import pandas as pd
import glob
import os

def combine_csv_files(directory_path, output_filename="combined_output.csv"):
    """
    Combines all CSV files in a directory into a single CSV.
    """
    try:
        all_files = glob.glob(os.path.join(directory_path, "*.csv"))
        df_from_each_file = (pd.read_csv(f) for f in all_files)
        combined_df = pd.concat(df_from_each_file, ignore_index=True)
        combined_df.to_csv(output_filename, index=False)
        print(f"Combined {len(all_files)} files into {output_filename}")
        return combined_df
    except Exception as e:
        print(f"Error combining files: {e}")
        return None

if __name__ == "__main__":
    # Example usage
    # combine_csv_files("./data_folder")
    pass
